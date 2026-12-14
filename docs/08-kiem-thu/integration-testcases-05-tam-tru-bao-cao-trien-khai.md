# Integration test case – Phần Tạm trú/vắng, Báo cáo, Nhắc nợ & Dashboard

> Người viết: **Đỗ Tuấn Anh (Người 5)** · Kiểm thử cả luồng qua API thật + PostgreSQL 16.
> Test tự động liên quan: `backend/tests/integration/test_sprint4_e2e.py::test_sprint4_vehicles_meters_outbox_stats_and_exports_e2e` (và luồng tạm trú/thống kê dân cư trong `test_sprint2_e2e.py`). Cần biến môi trường `BLUEMOON_INTEGRATION_DB_URL`.

| Mã | Luồng | Các bước | Kết quả mong đợi | Có trong test tự động? |
|---|---|---|---|---|
| IT-N5-01 | Outbox nhắc nợ email (`UC13`, `BR08`) | 1. Mở đợt thu `2026-11` có công nợ cho `A-1205` (có email) và `A-1206` (không nợ) · 2. Gắn `_RecordingEmailSender` · 3. `POST /api/v1/dot-thu/{dot_id}/nhac-no` · 4. `GET /api/v1/dot-thu/{dot_id}/nhac-no` | `200`, `queued == 1`, `skipped_no_email == 0`; lịch sử có 1 dòng trạng thái `THANH_CONG`; `sender.sent` nhận đủ 1 email | Có (`test_sprint4_e2e.py`) |
| IT-N5-02 | Thống kê thu phí & Xuất báo cáo (`UC14`, `UC16`, `BR06`) | 1. `GET /api/v1/thong-ke/thu-phi` (`KE_TOAN`) · 2. `GET /api/v1/bao-cao/thu-phi.xlsx` · 3. `GET /api/v1/bao-cao/thu-phi.pdf` · 4. `GET /api/v1/bao-cao/dan-cu.xlsx` bằng `TO_TRUONG` và `KE_TOAN` | `total_due == 1_990_000`; file `.xlsx` > 1 KB; file `.pdf` bắt đầu `%PDF-`; `TO_TRUONG` xuất dân cư `200`, `KE_TOAN` bị chặn `403` | Có (`test_sprint4_e2e.py`) |
| IT-N5-03 | Tạm trú dài hạn + Tạm vắng & Thống kê dân cư (`UC06`, `UC15`) | 1. `POST /api/v1/tam-tru-vang` (`TAM_TRU`, `create_nhan_khau=true`) · 2. `POST /api/v1/tam-tru-vang` (`TAM_VANG` cho cư dân) · 3. `PATCH /api/v1/tam-tru-vang/{id}` kết thúc `TAM_VANG` · 4. `GET /api/v1/thong-ke/dan-cu` | Tạo được nhân khẩu `TAM_TRU`; tạm vắng đổi nhân khẩu → `TAM_VANG` và khôi phục → `THUONG_TRU` khi kết thúc; `/thong-ke/dan-cu` đếm đúng `active_temp_residence` và `active_temp_absence` | Có một phần (`test_sprint2_e2e.py`) |
| IT-N5-04 | Chặn nhắc nợ khi đợt thu đã khóa sổ (`BR08`) | 1. `POST /api/v1/dot-thu/{dot_id}/khoa` · 2. `POST /api/v1/dot-thu/{dot_id}/nhac-no` | `409 Conflict` ("Đợt thu đã khóa sổ (DA_KHOA)...") | Chưa – kiểm thử thủ công qua API / Swagger |

**Tổng:** 4 ca (≥ 3 ca yêu cầu) · 3 ca có trong integration test tự động (`test_sprint4_e2e.py`, `test_sprint2_e2e.py`) · 1 ca kiểm thử thủ công qua API.
