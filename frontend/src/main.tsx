import { QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider, theme } from "antd";
import viVN from "antd/locale/vi_VN";
import en from "antd/locale/en_US";
import ja from "antd/locale/ja_JP";
import { usePreferences } from "./app/preferences";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { queryClient } from "./app/queryClient";
import "./index.css";

function Root() {
  const { language, dark } = usePreferences();
  const sidebar = dark ? "#111113" : "#112e49";
  return (
    <ConfigProvider
      locale={{ vi: viVN, en, ja }[language]}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        components: {
          Layout: { siderBg: sidebar, headerBg: dark ? "#18181b" : "#fff" },
          Menu: {
            darkItemBg: sidebar,
            darkItemColor: "#d3e3f1",
            darkItemSelectedBg: "#205d91",
            darkItemHoverBg: "#193f60",
            itemHeight: 46,
          },
          Table: dark ? {} : { headerBg: "#eff4f8", headerColor: "#304963", rowHoverBg: "#f2f8ff" },
          Button: { primaryShadow: "none", fontWeight: 600 },
        },
        token: {
          borderRadius: 8,
          controlHeight: 38,
          controlHeightLG: 46,
          colorBgLayout: dark ? "#09090b" : "#f3f6fa",
          colorBgContainer: dark ? "#18181b" : "#fff",
          ...(dark ? { colorPrimary: "#569eff", colorTextPlaceholder: "#a1a1aa" } : {
            colorBorder: "#bdcbd9",
            colorPrimary: "#155da0",
            colorError: "#c81e1e",
            colorText: "#0f172a",
            colorTextSecondary: "#475569",
            colorTextDescription: "#475569",
            colorTextPlaceholder: "#64748b",
          }),
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", sans-serif',
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ConfigProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><Root /></StrictMode>
);
