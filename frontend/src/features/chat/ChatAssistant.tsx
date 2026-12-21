import { CloseOutlined, MessageOutlined, PlusOutlined, SendOutlined } from "@ant-design/icons";
import { Alert, Button, Drawer, FloatButton, Input, Spin, Typography } from "antd";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { apiClient } from "../../app/apiClient";
import { getApiErrorMessage } from "../../shared/utils/format";
import "./chatAssistant.css";

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageBytes = 1536 * 1024;

type ChatImage = {
  mime_type: string;
  data: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  image?: ChatImage;
};

export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState<ChatImage>();
  const [readingImage, setReadingImage] = useState(false);
  const [pending, setPending] = useState<ChatMessage | null>(null);
  const [error, setError] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) bottom.current?.scrollIntoView({ block: "end" });
  }, [open, messages, pending, error]);

  useEffect(() => () => request.current?.abort(), []);

  const busy = Boolean(pending) || readingImage;

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (!imageMimeTypes.includes(file.type) || file.size === 0 || file.size > maxImageBytes) {
      setError("Chọn ảnh JPG, PNG hoặc WebP có dung lượng tối đa 1,5 MB.");
      return;
    }

    setReadingImage(true);
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setImage({ mime_type: file.type, data: dataUrl.slice(dataUrl.indexOf(",") + 1) });
    };
    reader.onerror = () => setError("Không đọc được ảnh. Hãy thử chọn lại.");
    reader.onloadend = () => setReadingImage(false);
    reader.readAsDataURL(file);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if ((!text && !image) || readingImage || request.current) return;

    const controller = new AbortController();
    const question: ChatMessage = {
      role: "user",
      text: text || "Mô tả ảnh này.",
      image,
    };
    const conversation = [...messages, question];
    request.current = controller;
    setError("");
    setPending(question);
    try {
      const { data } = await apiClient.post<{ reply: string }>(
        "/chat",
        { messages: conversation.slice(-11) },
        { signal: controller.signal, timeout: 40000 },
      );
      setMessages([...conversation, { role: "assistant", text: data.reply }]);
      setDraft("");
      setImage(undefined);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(getApiErrorMessage(err, "Hiện không gửi được câu hỏi. Hãy thử lại."));
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(null);
    }
  }

  return (
    <>
      <FloatButton
        icon={<MessageOutlined />}
        type="primary"
        aria-label="Mở trợ lý AI"
        tooltip="Trợ lý AI"
        onClick={() => setOpen(true)}
      />
      <Drawer
        title="Trợ lý AI"
        open={open}
        width="min(100vw, 460px)"
        onClose={() => setOpen(false)}
        styles={{ body: { padding: 0, display: "flex", flexDirection: "column" } }}
        extra={
          <Button
            type="text"
            disabled={busy || (!messages.length && !draft && !image)}
            onClick={() => {
              setMessages([]);
              setDraft("");
              setImage(undefined);
              setError("");
            }}
          >
            Chat mới
          </Button>
        }
      >
        <div className="bm-chat-history" role="log" aria-label="Lịch sử trò chuyện" aria-live="polite">
          {messages.length === 0 && !pending && (
            <div className="bm-chat-welcome">
              <MessageOutlined aria-hidden="true" />
              <Typography.Title level={4}>Bạn muốn hỏi gì?</Typography.Title>
              <Typography.Text type="secondary">
                Hỏi về cách dùng BlueMoon hoặc một chủ đề khác.
              </Typography.Text>
            </div>
          )}
          {(pending ? [...messages, pending] : messages).map((item, index) => (
            <div className={`bm-chat-bubble bm-chat-${item.role}`} key={index}>
              {item.image && (
                <img className="bm-chat-image" src={`data:${item.image.mime_type};base64,${item.image.data}`} alt="Ảnh đính kèm" />
              )}
              {item.text}
            </div>
          ))}
          {pending && (
            <div className="bm-chat-bubble bm-chat-assistant">
              <Spin size="small" /> <span>Gemini đang trả lời…</span>
            </div>
          )}
          {error && <Alert type="error" showIcon message={error} />}
          <div ref={bottom} />
        </div>
        <form className="bm-chat-form" onSubmit={send}>
          {image && (
            <div className="bm-chat-attachment">
              <img className="bm-chat-image" src={`data:${image.mime_type};base64,${image.data}`} alt="Ảnh đã chọn" />
              <Button
                type="text"
                icon={<CloseOutlined />}
                aria-label="Gỡ ảnh đính kèm"
                disabled={busy}
                onClick={() => setImage(undefined)}
              />
            </div>
          )}
          <Input.TextArea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Nhập câu hỏi"
            aria-label="Câu hỏi cho trợ lý AI"
            maxLength={2000}
            autoSize={{ minRows: 2, maxRows: 5 }}
            disabled={Boolean(pending)}
          />
          <div className="bm-chat-actions">
            <input
              ref={imageInput}
              type="file"
              accept={imageMimeTypes.join(",")}
              onChange={selectImage}
              hidden
            />
            <Button
              icon={<PlusOutlined />}
              aria-label="Thêm ảnh"
              disabled={busy}
              onClick={() => imageInput.current?.click()}
            />
            <Button
              type="primary"
              htmlType="submit"
              icon={<SendOutlined />}
              loading={Boolean(pending)}
              disabled={busy || (!draft.trim() && !image)}
            >
              Gửi
            </Button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
