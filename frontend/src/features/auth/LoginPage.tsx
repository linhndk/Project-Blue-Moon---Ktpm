import { TranslatedText } from "../../shared/components/TranslatedText";
import { Preferences } from "../../shared/components/Preferences";
import { t, translateDetail } from "../../app/preferences";
import { LockOutlined, MailOutlined, MoonFilled } from "@ant-design/icons";
import { Alert, Button, Form, Input, Typography } from "antd";

import { useSystemConfig } from "../../shared/api/systemConfig";
import "./LoginPage.css";
import { type LoginFormValues, useLoginAction } from "./useLoginAction";

export function LoginPage() {
  const sysCfg = useSystemConfig();
  const { errorMsg, submitting, submitLogin } = useLoginAction();

  return (
    <main className="bm-login">
      <section className="bm-night">
        <div className="bm-brand"><MoonFilled />{t(sysCfg.building_name)}</div>
        <p>{t(sysCfg.app_subtitle)}</p>
        <svg viewBox="0 0 600 480" aria-hidden="true">
          <circle cx="398" cy="155" r="106" fill="#fff4d1" />
          {[76, 128, 62, 174, 109, 154, 102, 126].map((height, i) => (
            <rect key={i} x={i * 77} y={480 - height} width="76" height={height} fill="#477ba5" />
          ))}
          {[-48, 102, 272, 443].map((x, i) => (
            <g key={x} transform={`translate(${x} ${[229, 107, 286, 197][i]})`}>
              <path d="M0 0h112v380H0z" fill="#183e61" />
              <path d="M112 0l42 17v380h-42z" fill="#102c48" />
              <path d="M12 0v-10h73V0M26 -10v-24" stroke="#183e61" strokeWidth="3" fill="#183e61" />
              {Array.from({ length: 12 }, (_, row) => (
                <g key={row} transform={`translate(0 ${row * 32})`}>
                  {[9, 34, 63, 88].map((left, j) => (
                    <rect key={left} x={left} y="8" width="15" height="17"
                      fill={(row * 7 + j * 3 + i * row) % 11 < 3 ? "#ffcf88" : "#345f85"} />
                  ))}
                  <path d="M-3 25h116v5H-3z" fill="#668dab" />
                  <path d="M113 25l43 16v5l-43 -16z" fill="#295173" />
                </g>
              ))}
            </g>
          ))}
        </svg>
      </section>
      <section className="bm-login-panel">
        <Preferences />
        <Typography.Title level={1}>{t("Đăng nhập")}</Typography.Title>
        <Typography.Paragraph type="secondary">
          {t("Sử dụng tài khoản nội bộ của bạn.")}
        </Typography.Paragraph>
        {errorMsg && (
          <Alert type="error" message={translateDetail(errorMsg)} showIcon style={{ marginBottom: 16 }} />
        )}
        <Form<LoginFormValues>
          layout="vertical" size="large" requiredMark={false}
          onFinish={(v) => void submitLogin(v)}
          className="bm-login-form"
        >
          <Form.Item
            label={t("Email")}
            name="email"
            rules={[{ required: true, message: <TranslatedText text="Vui lòng nhập email." /> }]}
          >
            <Input
              autoComplete="username" inputMode="email" prefix={<MailOutlined />}
              placeholder={sysCfg.login_email_placeholder}
            />
          </Form.Item>
          <Form.Item
            label={t("Mật khẩu")}
            name="password"
            rules={[{ required: true, message: <TranslatedText text="Vui lòng nhập mật khẩu." /> }]}
          >
            <Input.Password autoComplete="current-password" prefix={<LockOutlined />} placeholder="••••••••" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            {t("Đăng nhập")}
          </Button>
        </Form>
      </section>
    </main>
  );
}
