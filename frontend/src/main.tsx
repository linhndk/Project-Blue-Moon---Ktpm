import { QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { queryClient } from "./app/queryClient";
import "./index.css";

dayjs.locale("vi");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider
      locale={viVN}
      theme={{
        components: {
          Layout: { siderBg: "#112e49", headerBg: "#fff" },
          Menu: {
            darkItemBg: "#112e49",
            darkItemColor: "#d3e3f1",
            darkItemSelectedBg: "#205d91",
            darkItemHoverBg: "#193f60",
            itemHeight: 46,
          },
          Table: { headerBg: "#eff4f8", headerColor: "#304963", rowHoverBg: "#f2f8ff" },
          Button: { primaryShadow: "none", fontWeight: 600 },
        },
        token: {
          borderRadius: 8,
          controlHeight: 38,
          controlHeightLG: 46,
          colorBgLayout: "#f3f6fa",
          colorBorder: "#bdcbd9",
          colorPrimary: "#155da0",
          colorError: "#c81e1e",
          colorText: "#0f172a",
          colorTextSecondary: "#475569",
          colorTextDescription: "#475569",
          colorTextPlaceholder: "#64748b",
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", sans-serif',
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ConfigProvider>
  </StrictMode>
);
