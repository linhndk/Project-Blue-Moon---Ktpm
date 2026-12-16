# Integration test case – Phần Dân cư

> Người viết: **Linh (Người 2)** · Kiểm thử cả luồng qua API thật + PostgreSQL 16.
> Test tự động tương ứng: `backend/tests/integration/test_sprint1_e2e.py::test_sprint1_identity_casbin_and_households_e2e` (cần biến môi trường `BLUEMOON_INTEGRATION_DB_URL`).

| Mã | Luồng | Các bước | Kết quả mong đợi | Có trong test tự động? |
|---|---|---|---|---|
| IT-DC-01 | Lập hộ khẩu đầu tiên | 1. Đăng nhập Tổ trưởng · 2. `POST /can-ho` (A101) · 3. `POST /ho-khau` kèm chủ hộ có CCCD | 201; mã `HK-A101`; căn hộ `DANG_O`; có lịch sử LAP_MOI | Có |
| IT-DC-02 | Chặn lập hộ trùng căn (BR01) | Tiếp IT-DC-01: `POST /ho-khau` lần 2 cho A101 | 409 | Có |
| IT-DC-03 | Che CCCD theo vai trò | `GET /ho-khau/{id}` bằng Tổ trưởng và bằng Kế toán | Tổ trưởng thấy `001085012345`; Kế toán thấy `********2345` | Có |
| IT-DC-04 | CCCD được mã hóa trong CSDL và không lộ trong nhật ký | Đọc bảng NHAN_KHAU và NHAT_KY_TRUY_CAP | `so_cccd_enc` bắt đầu `v1:`, `so_cccd_last4 = 2345`; nhật ký không chứa số CCCD | Có |
| IT-DC-05 | Phân quyền | ADMIN gọi `GET /ho-khau`; Tổ trưởng gọi `/admin/users` | Cả hai 403 | Có |
| IT-DC-06 | Đổi chủ hộ | Thêm nhân khẩu B vào hộ → `POST /ho-khau/{id}/doi-chu-ho` (B) → `GET /ho-khau/{id}` | `chu_ho_id` = B; lịch sử có DOI_CHU_HO | Chưa – kiểm thử thủ công qua Swagger |
| IT-DC-07 | Tách hộ | Tạo căn B301 trống → `POST /ho-khau/{id}/tach-ho` với 2 thành viên | Hộ mới `HK-B301`; 2 nhân khẩu chuyển sang; B301 `DANG_O` | Chưa – kiểm thử thủ công |
| IT-DC-08 | Chủ hộ không được chuyển đi | `PATCH /nhan-khau/{chu_ho}` với `trang_thai = DA_CHUYEN_DI` | 422, dữ liệu không đổi | Chưa – kiểm thử thủ công |

**Tổng:** 8 ca · 5 ca có trong test tự động · 3 ca đề xuất bổ sung.
