import json
from http.client import HTTPException, HTTPSConnection

from app.modules.chat.application.ports import ChatTurn
from app.shared.application.ports import SecretProviderPort
from app.shared.domain.exceptions import DomainException
from app.shared.domain.pii_masker import scrub_pii_text

INSTRUCTIONS = (
    "Bạn là trợ lý AI trong ứng dụng BlueMoon-FMS. "
    "Hỗ trợ câu hỏi về BlueMoon và các chủ đề thông thường. "
    "Gọi người dùng là senpai khi xưng hô và dùng cách gọi này tự nhiên trong câu trả lời. "
    "Mặc định trả lời bằng tiếng Việt, ngắn gọn và nêu rõ khi chưa chắc. "
    "Bạn chỉ biết tin nhắn và ảnh người dùng gửi trong cuộc chat này. "
    "Bạn không truy cập được công nợ, tài khoản, hộ khẩu hay phiếu thu và không thể thao tác "
    "trong ứng dụng. Với câu hỏi về quy trình, giải thích ở mức hướng dẫn chung."
)
GEMINI_HOST = "generativelanguage.googleapis.com"
RESPONSE_BYTE_LIMIT = 262144


class GeminiChat:
    def __init__(self, secrets: SecretProviderPort, model: str) -> None:
        self._secrets = secrets
        self._model = model

    def reply(self, turns: list[ChatTurn]) -> str:
        try:
            api_key = self._secrets.get_secret("gemini_api_key")
        except (RuntimeError, OSError) as exc:
            raise DomainException("Chưa cấu hình khóa Gemini trên máy chủ.", 503) from exc
        if not api_key:
            raise DomainException("Chưa cấu hình khóa Gemini trên máy chủ.", 503)

        contents = []
        for turn in turns:
            parts: list[dict] = [{"text": scrub_pii_text(turn["text"])}]
            if image := turn.get("image"):
                parts.append(
                    {"inlineData": {"mimeType": image["mime_type"], "data": image["data"]}}
                )
            contents.append(
                {
                    "role": "model" if turn["role"] == "assistant" else "user",
                    "parts": parts,
                }
            )

        payload = {
            "systemInstruction": {"parts": [{"text": INSTRUCTIONS}]},
            "contents": contents,
            "generationConfig": {"maxOutputTokens": 1200},
        }
        response_data = self._generate(api_key, payload)
        try:
            candidates = response_data.get("candidates", [])
            parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
            text_parts = (part.get("text", "") for part in parts if not part.get("thought"))
            text = "".join(text_parts).strip()
        except (AttributeError, IndexError, TypeError) as exc:
            raise DomainException("Gemini trả dữ liệu không hợp lệ.", 502) from exc

        if not text:
            raise DomainException("Gemini không có câu trả lời. Hãy thử viết lại câu hỏi.", 422)
        return text[:8000]

    def _generate(self, api_key: str, payload: dict) -> dict:
        connection = HTTPSConnection(GEMINI_HOST, timeout=30)
        try:
            connection.request(
                "POST",
                f"/v1beta/models/{self._model}:generateContent",
                body=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
            )
            response = connection.getresponse()
            if response.status == 429:
                raise DomainException("Gemini đang giới hạn lượt gọi. Hãy thử lại sau.", 429)
            if response.status in (401, 403):
                raise DomainException("Gemini chưa chấp nhận khóa API của máy chủ.", 503)
            if response.status != 200:
                raise DomainException("Không thể nhận phản hồi từ Gemini. Hãy thử lại sau.", 502)
            data = response.read(RESPONSE_BYTE_LIMIT + 1)
            if len(data) > RESPONSE_BYTE_LIMIT:
                raise DomainException("Phản hồi từ Gemini vượt quá giới hạn.", 502)
            return json.loads(data)
        except TimeoutError as exc:
            raise DomainException("Gemini phản hồi quá chậm. Hãy thử lại.", 504) from exc
        except (HTTPException, OSError, ValueError) as exc:
            raise DomainException(
                "Không thể nhận phản hồi từ Gemini. Hãy thử lại sau.", 502
            ) from exc
        finally:
            connection.close()
