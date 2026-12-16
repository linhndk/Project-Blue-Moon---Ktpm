# Tổng hợp API – Phần Tạm trú/vắng, Thống kê, Báo cáo & Nhắc nợ

> Người viết: **Đỗ Tuấn Anh (Người 5)** · Tiền tố `/api/v1` · Xác thực: `Authorization: Bearer <JWT>` · Quyền: PyCasbin (`backend/app/seed.py`)
> Nguồn: `backend/app/modules/residence/adapters/inbound/temp_residence_router.py` (4 endpoint) và `backend/app/modules/reporting/adapters/inbound/router.py` (6 endpoint).

| # | Phương thức | Đường dẫn | Tham số / Dữ liệu gửi | Trả về | Mã lỗi chính | Vai trò |
|---|---|---|---|---|---|---|
| 1 | GET | `/tam-tru-vang` | `q`, `loai` (`TAM_TRU`/`TAM_VANG`), `trang_thai`, `expiring_days` (0–90), `page`, `page_size` (≤100) | `TamTruTamVangListResponse` (`{items, total, page, page_size}`) — chỉ `TO_TRUONG` xem đủ 12 số CCCD | 401, 403 | `TO_TRUONG` |
| 2 | POST | `/tam-tru-vang` | `{loai, can_ho_id, nhan_khau_id, ho_ten_khach, so_cccd_khach, tu_ngay, den_ngay, ly_do, create_nhan_khau, ngay_sinh_khach, gioi_tinh_khach}` | `201 TamTruTamVangDTO` (nếu `TAM_VANG` tự đổi nhân khẩu sang `TAM_VANG`; nếu `create_nhan_khau=true` tạo nhân khẩu `TAM_TRU`) | 404 căn hộ/nhân khẩu, 409 trùng CCCD, 422 ngày/tuổi không hợp lệ | `TO_TRUONG` |
| 3 | PATCH | `/tam-tru-vang/{record_id}` | `{den_ngay, ly_do, trang_thai}` (`HIEU_LUC`/`HET_HAN`/`DA_HUY`) | `{id, den_ngay, trang_thai}` (đóng `TAM_VANG` tự khôi phục nhân khẩu về `THUONG_TRU`) | 404, 422 không gia hạn được khi hết hạn | `TO_TRUONG` |
| 4 | GET | `/thong-ke/dan-cu` | – | `ResidentDemographicsDTO` (`active_total`, `by_status`, `by_gender`, `by_age_group`, căn hộ, hộ hiệu lực, tạm trú/vắng, sắp hết hạn) | 401, 403 | `TO_TRUONG` |
| 5 | GET | `/thong-ke/thu-phi` | `dot_thu_id` (tùy chọn) | `BillingStatsDTO` (`total_due`, `total_paid`, `total_remaining`, `collection_rate_pct`, `by_period`, `top_debtors`) | 401, 403 | `KE_TOAN` |
| 6 | POST | `/dot-thu/{dot_thu_id}/nhac-no` | – | `ReminderQueueResponse` (`{dot_thu_id, queued, skipped_no_email, remaining_quota}`) + đẩy `BackgroundTasks` gửi SMTP | 404 đợt thu, 409 đợt `DA_KHOA` (BR08) | `KE_TOAN` |
| 7 | GET | `/dot-thu/{dot_thu_id}/nhac-no` | – | Danh sách `ReminderHistoryDTO` (`email_nhan`, `tong_no_nhac`, `trang_thai`, `thoi_diem_gui`) | 404 đợt thu | `KE_TOAN` |
| 8 | GET | `/bao-cao/thu-phi.xlsx` | `dot_thu_id` (tùy chọn) | Tệp Excel `.xlsx` (8 cột + dòng `TỔNG CỘNG`, đã khử công thức `safe_excel_text`) | 401, 403 | `KE_TOAN` |
| 9 | GET | `/bao-cao/thu-phi.pdf` | `dot_thu_id` (tùy chọn) | Tệp PDF `.pdf` (7 cột + dòng `TỔNG CỘNG`, dựng bằng ReportLab) | 401, 403 | `KE_TOAN` |
| 10 | GET | `/bao-cao/dan-cu.xlsx` | – | Tệp Excel `.xlsx` (8 cột, cột CCCD luôn che dạng `********1234`) | 401, 403 (`KE_TOAN` bị chặn) | `TO_TRUONG` |

**Tổng:** **10 endpoint** (4 endpoint phần Tạm trú/vắng & Thống kê dân cư + 6 endpoint phần Báo cáo, Thống kê thu phí & Nhắc nợ Outbox).
