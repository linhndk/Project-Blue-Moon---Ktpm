# Tổng hợp API – Phần Dân cư

> Người viết: **Linh (Người 2)** · Tiền tố `/api/v1` · Xác thực: header `Authorization: Bearer <JWT>` · Quyền: PyCasbin (`backend/app/seed.py`)
> Xem thử trực tiếp: chạy backend (môi trường dev, uvicorn cổng 8000) rồi mở Swagger tại đường dẫn `/api/docs` (bị tắt ở môi trường production).

| # | Phương thức | Đường dẫn | Dữ liệu gửi / tham số | Trả về | Mã lỗi chính | Vai trò |
|---|---|---|---|---|---|---|
| 1 | GET | `/can-ho` | `trang_thai` (DANG_O/TRONG), `q` | Danh sách `CanHoDTO` | 401, 403 | TO_TRUONG, KE_TOAN |
| 2 | POST | `/can-ho` | `{ma_can_ho, tang, dien_tich_m2}` | 201 `CanHoDTO` | 409 trùng mã, 422 | TO_TRUONG |
| 3 | GET | `/ho-khau` | `q`, `trang_thai`, `page`, `page_size` (≤100) | `{items, total}` | 403 | TO_TRUONG, KE_TOAN |
| 4 | POST | `/ho-khau` | `{can_ho_id, ngay_lap, ghi_chu, chu_ho:{ho_ten, ngay_sinh, gioi_tinh, so_cccd, email_lien_he}}` | 201 `HoKhauSummaryDTO` | 404 căn hộ, 409 BR01 / trùng CCCD, 422 | TO_TRUONG |
| 5 | GET | `/ho-khau/{id}` | – | `HoKhauDetailDTO` (căn hộ, nhân khẩu, lịch sử) – CCCD che theo vai trò | 404 | TO_TRUONG, KE_TOAN |
| 6 | PATCH | `/ho-khau/{id}` | `{ghi_chu}` | Đối tượng JSON (dict) | 404 | TO_TRUONG |
| 7 | POST | `/ho-khau/{id}/doi-chu-ho` | `{new_chu_ho_id, ly_do}` | Đối tượng JSON (dict) | 422 không thuộc hộ / không còn cư trú | TO_TRUONG |
| 8 | POST | `/ho-khau/{id}/tach-ho` | `{target_can_ho_id, member_ids[], new_chu_ho_id, ngay_lap}` | 201, JSON (dict) thông tin hộ mới | 409 BR01, 422 thiếu chủ hộ mới | TO_TRUONG |
| 9 | GET | `/nhan-khau` | `q` (tên / 4 số cuối CCCD / căn hộ / mã hộ), `ho_khau_id`, `trang_thai`, `page`, `page_size` | `NhanKhauListResponse` | 403 | TO_TRUONG |
| 10 | POST | `/nhan-khau` | `{ho_khau_id, ho_ten, ngay_sinh, gioi_tinh, so_cccd, quan_he_chu_ho, email_lien_he, trang_thai}` | 201 `NhanKhauSummaryDTO` | 409 trùng CCCD, 422 | TO_TRUONG |
| 11 | PATCH | `/nhan-khau/{id}` | Các trường cần sửa + `update_cccd`, `ly_do` | Đối tượng JSON (dict) | 422 BR02/BR05 (chủ hộ không được chuyển đi / mất) | TO_TRUONG |

Ngoài ra trong cùng router: `GET /nhan-khau/import/template`, `POST /nhan-khau/import` (Người 4 – Import Excel).

**Mã lỗi chung:** 401 chưa đăng nhập / token hết hạn · 403 sai vai trò ("Bạn không có quyền truy cập chức năng này theo chính sách PyCasbin.") · 404 không tìm thấy · 409 xung đột dữ liệu · 422 dữ liệu không hợp lệ.

**Ví dụ** – lập hộ khẩu (dữ liệu giả):
```http
POST /api/v1/ho-khau
Authorization: Bearer <token Tổ trưởng>
Content-Type: application/json

{"can_ho_id": 1, "ngay_lap": "2026-11-17",
 "chu_ho": {"ho_ten": "Trần Văn Bình", "ngay_sinh": "1980-03-12", "gioi_tinh": "NAM",
            "so_cccd": "001080012345", "email_lien_he": "binh@example.com"}}
```
→ `201 Created` với `"ma_ho_khau": "HK-A101"`; gửi lại lần 2 → `409` "Căn hộ A101 đã có hộ khẩu đang hiệu lực (BR01)."
