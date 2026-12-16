# Prototype / Wireframe – Phần Dân cư

> Người thực hiện: **Linh (Người 2)** · Vẽ dạng khung (wireframe) bám theo giao diện thật trong `frontend/src/features/residence/` (nhãn, cột, nút lấy từ code). Dữ liệu trong hình là dữ liệu giả.
> Số tròn đỏ là ghi chú hành vi.

| # | Màn hình | File | Vai trò | API dùng |
|---|---|---|---|---|
| 01 | Danh sách hộ khẩu (tab "Hộ khẩu & Căn hộ") | [01-danh-sach-ho-khau.svg](01-danh-sach-ho-khau.svg) | Tổ trưởng (Kế toán chỉ xem) | `GET /ho-khau` |
| 02 | Tra cứu nhân khẩu (tab "Tra cứu Nhân khẩu") | [02-tra-cuu-nhan-khau.svg](02-tra-cuu-nhan-khau.svg) | Tổ trưởng | `GET /nhan-khau` |
| 03 | Chi tiết hộ khẩu (ngăn kéo bên phải, tab Nhân khẩu / Lịch sử biến động) | [03-chi-tiet-ho-khau.svg](03-chi-tiet-ho-khau.svg) | Tổ trưởng, Kế toán | `GET /ho-khau/{id}` |
| 04 | Lập hộ khẩu mới kèm chủ hộ (+ hộp thoại Thêm căn hộ) | [04-lap-ho-khau.svg](04-lap-ho-khau.svg) | Tổ trưởng | `GET /can-ho?trang_thai=TRONG`, `POST /ho-khau`, `POST /can-ho` |
| 05 | Đổi chủ hộ & Tách hộ | [05-doi-chu-ho-tach-ho.svg](05-doi-chu-ho-tach-ho.svg) | Tổ trưởng | `POST /ho-khau/{id}/doi-chu-ho`, `POST /ho-khau/{id}/tach-ho` |
| 06 | Thêm nhân khẩu vào hộ (+ ghi chú hộp thoại Cập nhật nhân khẩu) | [06-them-sua-nhan-khau.svg](06-them-sua-nhan-khau.svg) | Tổ trưởng | `POST /nhan-khau`, `PATCH /nhan-khau/{id}` |

## Xem nhanh

![01](01-danh-sach-ho-khau.svg)
![02](02-tra-cuu-nhan-khau.svg)
![03](03-chi-tiet-ho-khau.svg)
![04](04-lap-ho-khau.svg)
![05](05-doi-chu-ho-tach-ho.svg)
![06](06-them-sua-nhan-khau.svg)

## Luồng điều hướng

```mermaid
flowchart LR
    M["Menu: Hộ khẩu & Căn hộ"] --> L["01 Danh sách hộ khẩu"]
    L -- "tab" --> T["02 Tra cứu nhân khẩu"]
    L -- "Thêm căn hộ / Lập hộ khẩu mới" --> C["04 Lập hộ khẩu"]
    L -- "Chi tiết" --> D["03 Chi tiết hộ"]
    D -- "Đổi chủ hộ / Tách hộ" --> S["05 Đổi chủ hộ & Tách hộ"]
    D -- "Thêm / Sửa nhân khẩu" --> N["06 Thêm / sửa nhân khẩu"]
    T -- "Sửa" --> N
```
