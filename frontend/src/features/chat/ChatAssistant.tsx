import { t, translateDetail } from "../../app/preferences";
import {
  ArrowRightOutlined,
  CloseOutlined,
  FileTextOutlined,
  MessageOutlined,
  PlusOutlined,
  SendOutlined,
  ThunderboltOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { Alert, Button, Drawer, FloatButton, Input, Spin, type GetRef } from "antd";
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
  const composer = useRef<GetRef<typeof Input.TextArea>>(null);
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
      text: text || t("Mô tả ảnh này."),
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
        setError(getApiErrorMessage(err, "Hiện không gửi được câu hỏi. Hãy thử lại.", false));
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(null);
    }
  }

  return (
    <>
      <FloatButton
        className="bm-chat-launcher"
        icon={<MessageOutlined />}
        type="primary"
        aria-label={t("Mở trợ lý AI")}
        tooltip={t("Trợ lý AI")}
        onClick={() => setOpen(true)}
      />
      <Drawer
        rootClassName="bm-chat"
        title={
          <div className="bm-chat-heading">
            <span className="bm-chat-mark"><ThunderboltOutlined aria-hidden="true" /></span>
            <span>{t("Trợ lý AI")}</span>
          </div>
        }
        open={open}
        width="min(100vw, 480px)"
        closable={false}
        onClose={() => setOpen(false)}
        extra={
          <div className="bm-chat-toolbar">
            <Button
              type="text"
              className="bm-chat-reset"
              disabled={busy || (!messages.length && !draft && !image)}
              onClick={() => {
                setMessages([]);
                setDraft("");
                setImage(undefined);
                setError("");
                composer.current?.focus();
              }}
            >
              {t("Chat mới")}
            </Button>
            <Button
              type="text"
              className="bm-chat-close"
              icon={<CloseOutlined />}
              aria-label={t("Đóng trợ lý AI")}
              onClick={() => setOpen(false)}
            />
          </div>
        }
      >
        <div className="bm-chat-history" role="log" aria-label={t("Lịch sử trò chuyện")} aria-live="polite">
          {messages.length === 0 && !pending && (
            <div className="bm-chat-welcome">
              <span className="bm-chat-mark bm-chat-mark-large">
                <MessageOutlined aria-hidden="true" />
              </span>
              <h2>{t("Bạn muốn hỏi gì?")}</h2>
              <p>{t("Hỏi về cách dùng BlueMoon hoặc một chủ đề bạn quan tâm.")}</p>
              <div className="bm-chat-suggestions">
                {[
                  { icon: <WalletOutlined />, text: t("Khoản thu được tính thế nào?") },
                  { icon: <FileTextOutlined />, text: t("Cách lập phiếu thu?") },
                ].map(({ icon, text }) => (
                  <Button
                    key={text}
                    className="bm-chat-suggestion"
                    icon={icon}
                    disabled={busy}
                    onClick={() => {
                      setDraft(text);
                      setError("");
                      composer.current?.focus();
                    }}
                  >
                    <span>{text}</span>
                    <ArrowRightOutlined aria-hidden="true" />
                  </Button>
                ))}
              </div>
            </div>
          )}
          {(pending ? [...messages, pending] : messages).map((item, index) => (
            <div className={`bm-chat-bubble bm-chat-${item.role}`} key={index}>
              {item.image && (
                <img className="bm-chat-image" src={`data:${item.image.mime_type};base64,${item.image.data}`} alt={t("Ảnh đính kèm")} />
              )}
              <span>{item.text}</span>
            </div>
          ))}
          {pending && (
            <div className="bm-chat-bubble bm-chat-assistant bm-chat-pending" role="status">
              <Spin size="small" /> <span>{t("Đang soạn phản hồi…")}</span>
            </div>
          )}
          {error && <Alert type="error" showIcon message={translateDetail(error)} />}
          <div ref={bottom} />
        </div>
        <form className="bm-chat-form" onSubmit={send}>
          {image && (
            <div className="bm-chat-attachment">
              <img className="bm-chat-image" src={`data:${image.mime_type};base64,${image.data}`} alt={t("Ảnh đã chọn")} />
              <Button
                type="text"
                icon={<CloseOutlined />}
                aria-label={t("Gỡ ảnh đính kèm")}
                disabled={busy}
                onClick={() => setImage(undefined)}
              />
            </div>
          )}
          <Input.TextArea
            ref={composer}
            variant="borderless"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("Nhập câu hỏi")}
            aria-label={t("Câu hỏi cho trợ lý AI")}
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
              className="bm-chat-add"
              icon={<PlusOutlined />}
              aria-label={t("Thêm ảnh")}
              disabled={busy}
              onClick={() => imageInput.current?.click()}
            />
            <Button
              className="bm-chat-send"
              type="primary"
              htmlType="submit"
              icon={<SendOutlined />}
              loading={Boolean(pending)}
              disabled={busy || (!draft.trim() && !image)}
            >
              {t("Gửi")}
            </Button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
