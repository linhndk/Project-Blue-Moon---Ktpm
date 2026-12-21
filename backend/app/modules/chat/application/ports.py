from typing import Literal, NotRequired, Protocol, TypedDict

ImageMimeType = Literal["image/jpeg", "image/png", "image/webp"]


class ChatImage(TypedDict):
    mime_type: ImageMimeType
    data: str


class ChatTurn(TypedDict):
    role: Literal["user", "assistant"]
    text: str
    image: NotRequired[ChatImage]


class ChatPort(Protocol):
    def reply(self, turns: list[ChatTurn]) -> str: ...
