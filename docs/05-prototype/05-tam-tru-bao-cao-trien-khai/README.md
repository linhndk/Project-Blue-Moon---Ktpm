# Prototype / Wireframe – Phần Tạm trú/vắng, Báo cáo & Dashboard

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Vẽ bám theo nhãn và luồng thật trong `frontend/src/features/residence/TempResidencePage.tsx`, `TempResidenceModals.tsx` và `frontend/src/features/dashboard/DashboardPage.tsx`. Dữ liệu minh họa là dữ liệu giả.

| # | Màn hình | File | Vai trò | API dùng |
|---|---|---|---|---|
| 01 | Quản lý Tạm trú & Tạm vắng | [01-tam-tru-tam-vang.svg](01-tam-tru-tam-vang.svg) | Tổ trưởng | `GET /tam-tru-vang`, `PATCH /tam-tru-vang/{id}` |
| 02 | Hộp thoại Đăng ký mới & Gia hạn hồ sơ | [02-dang-ky-gia-han-tttv.svg](02-dang-ky-gia-han-tttv.svg) | Tổ trưởng | `POST /tam-tru-vang`, `PATCH /tam-tru-vang/{id}` |
| 03 | Tổng quan Hệ thống (góc nhìn Tổ trưởng) | [03-dashboard-to-truong.svg](03-dashboard-to-truong.svg) | Tổ trưởng | `GET /thong-ke/dan-cu`, `GET /health` |
| 04 | Tổng quan Hệ thống (góc nhìn Kế toán) | [04-dashboard-ke-toan.svg](04-dashboard-ke-toan.svg) | Kế toán | `GET /thong-ke/thu-phi`, `GET /health` |

## Xem nhanh

![01](01-tam-tru-tam-vang.svg)
![02](02-dang-ky-gia-han-tttv.svg)
![03](03-dashboard-to-truong.svg)
![04](04-dashboard-ke-toan.svg)

## Luồng điều hướng

```mermaid
flowchart LR
    D["Menu: Tổng quan (/)"] -->|"TO_TRUONG"| D3["03 Dashboard Tổ trưởng"]
    D -->|"KE_TOAN"| D4["04 Dashboard Kế toán"]
    M["Menu: Tạm trú / Tạm vắng (/tam-tru-vang)"] --> T["01 Danh sách Tạm trú & Tạm vắng"]
    T -->|"Đăng ký mới / Gia hạn"| F["02 Modal Đăng ký & Gia hạn"]
```
