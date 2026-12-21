import json
from unittest.mock import Mock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.main import app, domain_exception_handler
from app.modules.chat.adapters.inbound.router import build_chat_router
from app.modules.chat.adapters.outbound.gemini import GEMINI_HOST, GeminiChat
from app.modules.identity.adapters.inbound.dependencies import get_current_user
from app.shared.domain.exceptions import ValidationError

MODEL = "gemini-3.5-flash-lite"


def test_chat_requires_a_bearer_token() -> None:
    response = TestClient(app).post(
        "/api/v1/chat", json={"messages": [{"role": "user", "text": "Xin chào"}]}
    )
    assert response.status_code == 401


def test_gemini_uses_server_key_and_extracts_only_answer_text() -> None:
    secrets = Mock()
    secrets.get_secret.return_value = "test-key"
    with patch("app.modules.chat.adapters.outbound.gemini.HTTPSConnection") as factory:
        connection = factory.return_value
        response = connection.getresponse.return_value
        response.status = 200
        response.read.return_value = (
            b'{"candidates":[{"content":{"parts":'
            b'[{"text":"hidden","thought":true},{"text":"Xin chao!"}]}}]}'
        )
        reply = GeminiChat(secrets, MODEL).reply(
            [{"role": "user", "text": "Giải thích Docker"}]
        )

    assert reply == "Xin chao!"
    secrets.get_secret.assert_called_once_with("gemini_api_key")
    factory.assert_called_once_with(GEMINI_HOST, timeout=30)
    call = connection.request.call_args
    assert call.args == ("POST", f"/v1beta/models/{MODEL}:generateContent")
    assert call.kwargs["headers"]["x-goog-api-key"] == "test-key"
    assert json.loads(call.kwargs["body"])["contents"] == [
        {"role": "user", "parts": [{"text": "Giải thích Docker"}]}
    ]
    connection.close.assert_called_once()


def test_chat_forwards_valid_image_and_rejects_mismatched_type() -> None:
    secrets = Mock()
    secrets.get_secret.return_value = "test-key"
    chat = GeminiChat(secrets, MODEL)
    test_app = FastAPI()
    test_app.add_exception_handler(ValidationError, domain_exception_handler)
    test_app.include_router(build_chat_router(chat))
    test_app.dependency_overrides[get_current_user] = lambda: None
    client = TestClient(test_app)
    image = {"mime_type": "image/png", "data": "iVBORw0KGgo="}
    message = {"role": "user", "text": "Mô tả ảnh", "image": image}

    with patch.object(chat, "_generate") as generate:
        generate.return_value = {"candidates": [{"content": {"parts": [{"text": "Ảnh PNG"}]}}]}
        response = client.post("/api/v1/chat", json={"messages": [message]})
        assert response.json() == {"reply": "Chào senpai!\n\nẢnh PNG"}
        assert generate.call_args.args[1]["contents"] == [
            {
                "role": "user",
                "parts": [
                    {"text": "Mô tả ảnh"},
                    {"inlineData": {"mimeType": "image/png", "data": image["data"]}},
                ],
            }
        ]

        response = client.post(
            "/api/v1/chat",
            json={
                "messages": [
                    message,
                    {"role": "assistant", "text": "Chào senpai!\n\nẢnh PNG"},
                    {"role": "user", "text": "Mô tả thêm"},
                ]
            },
        )
        assert response.json() == {"reply": "Ảnh PNG"}

        generate.reset_mock()
        image["mime_type"] = "image/jpeg"
        response = client.post("/api/v1/chat", json={"messages": [message]})
        assert response.status_code == 422
        generate.assert_not_called()
