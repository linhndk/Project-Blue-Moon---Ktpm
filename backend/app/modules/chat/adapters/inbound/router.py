from base64 import b64decode
from binascii import Error as Base64Error
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, StringConstraints

from app.modules.chat.application.ports import ChatPort, ChatTurn, ImageMimeType
from app.modules.identity.adapters.inbound.dependencies import get_current_user
from app.shared.domain.exceptions import ValidationError

MAX_IMAGE_BYTES = 1536 * 1024


class ImageAttachment(BaseModel):
    mime_type: ImageMimeType
    data: str = Field(min_length=1, max_length=MAX_IMAGE_BYTES * 4 // 3)

    def validate_content(self) -> None:
        try:
            image_bytes = b64decode(self.data, validate=True)
        except (Base64Error, ValueError) as exc:
            raise ValidationError("Dữ liệu ảnh đính kèm không hợp lệ.") from exc

        matches_type = {
            "image/jpeg": image_bytes.startswith(b"\xff\xd8\xff"),
            "image/png": image_bytes.startswith(b"\x89PNG\r\n\x1a\n"),
            "image/webp": image_bytes.startswith(b"RIFF") and image_bytes[8:12] == b"WEBP",
        }
        if not matches_type[self.mime_type]:
            raise ValidationError("Nội dung ảnh không khớp với định dạng tệp.")


class Message(BaseModel):
    role: Literal["user", "assistant"]
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=8000)]
    image: ImageAttachment | None = None


class ChatRequest(BaseModel):
    messages: list[Message] = Field(min_length=1, max_length=11)


class ChatResponse(BaseModel):
    reply: str


def build_chat_router(chat: ChatPort) -> APIRouter:
    router = APIRouter(prefix="/api/v1/chat", tags=["Trợ lý AI"])

    @router.post(
        "",
        dependencies=[Depends(get_current_user)],
        summary="Gửi tin nhắn cho trợ lý AI",
    )
    def reply(payload: ChatRequest) -> ChatResponse:
        turns: list[ChatTurn] = []
        for index, item in enumerate(payload.messages):
            expected = "assistant" if index % 2 else "user"
            if item.role != expected or (item.role == "user" and len(item.text) > 2000):
                raise ValidationError(
                    "Lịch sử chat không hợp lệ hoặc câu hỏi vượt quá 2.000 ký tự."
                )
            turn = ChatTurn(role=item.role, text=item.text)
            if item.image is not None:
                if item.role != "user":
                    raise ValidationError("Chỉ tin nhắn của người dùng được đính kèm ảnh.")
                item.image.validate_content()
                turn["image"] = {"mime_type": item.image.mime_type, "data": item.image.data}
            turns.append(turn)
        if turns[-1]["role"] != "user":
            raise ValidationError("Hãy nhập câu hỏi mới cho trợ lý.")
        answer = chat.reply(turns)
        if len(turns) == 1 and not answer.casefold().startswith("chào senpai!"):
            answer = f"Chào senpai!\n\n{answer}"
        return ChatResponse(reply=answer[:8000])

    return router
