# Ghi chú đọc hiểu – Phần 5: Tạm trú/Tạm vắng, Báo cáo, Nhắc nợ, Dashboard & Triển khai

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`)
> Phạm vi: 32 file – tạm trú/tạm vắng (`UC06`), thống kê dân cư (`UC15`), module `reporting` (`UC13`, `UC14`, `UC16`), trang `dashboard`, hạ tầng Docker/Nginx/LGTM/Backup-Restore (`docker-compose.yml`, `infra/`, `scripts/`), kiểm thử `test_sprint4_e2e.py`, tài liệu `D01`.

---

## 1. Backend Tạm trú / Tạm vắng & Thống kê dân cư (`temp_residence.py`, `temp_residence_router.py`)

**Trả lời câu hỏi:** *Đăng ký / gia hạn tạm trú, tạm vắng gồm những thông tin gì?*

1. **Đăng ký mới (`POST /api/v1/tam-tru-vang`):**
   - Trường chung bắt buộc: `loai` (`TAM_TRU` hoặc `TAM_VANG`), `tu_ngay`, `den_ngay` (kiểm tra `den_ngay >= tu_ngay` qua `validate_temp_residence_dates`), tùy chọn `ly_do`.
   - **Nếu là `TAM_TRU` (khách / người thuê):** bắt buộc `can_ho_id`, `ho_ten_khach` (≥ 2 ký tự); tùy chọn `so_cccd_khach` (đủ 12 chữ số, mã hóa AES-256-GCM + lưu `last4` giống `NHAN_KHAU`). Nếu đánh dấu `create_nhan_khau = true` (người thuê dài hạn), bắt buộc nhập thêm `ngay_sinh_khach` và `gioi_tinh_khach` để tạo luôn một bản ghi `NHAN_KHAU` có `trang_thai = 'TAM_TRU'` gắn vào hộ khẩu hiệu lực của căn hộ đó (giúp thống kê dân cư `UC15` đầy đủ độ tuổi/giới tính).
   - **Nếu là `TAM_VANG` (cư dân đi vắng):** bắt buộc `nhan_khau_id` đang ở trạng thái `THUONG_TRU` hoặc `TAM_TRU`; hệ thống tự lấy `can_ho_id`, họ tên, CCCD mã hóa từ nhân khẩu đó và chuyển trạng thái nhân khẩu sang `TAM_VANG` trong cùng một transaction.
2. **Gia hạn / kết thúc (`PATCH /api/v1/tam-tru-vang/{record_id}`):**
   - Cho phép truyền `den_ngay` mới (chỉ gia hạn được khi hồ sơ đang `HIEU_LUC` và `den_ngay >= tu_ngay`, kiểm tra qua `validate_temp_extension`), `ly_do`, hoặc `trang_thai` (`HIEU_LUC`, `HET_HAN`, `DA_HUY`).
   - Khi kết thúc hoặc hủy hồ sơ `TAM_VANG` (`HET_HAN`/`DA_HUY`), `_restore_linked_resident_if_closing` tự động khôi phục trạng thái nhân khẩu liên kết về `THUONG_TRU`.
3. **Tra cứu & Thống kê (`GET /api/v1/tam-tru-vang`, `GET /api/v1/thong-ke/dan-cu`):**
   - Tra cứu phân trang hỗ trợ tìm theo từ khóa `q`, lọc `loai`, `trang_thai`, và `expiring_days` (0–90 ngày); chỉ `TO_TRUONG` được giải mã đủ 12 số CCCD khách, các vai trò khác nhận chuỗi che `********1234`.
   - `get_demographics_stats` tổng hợp dân cư theo trạng thái, giới tính, 4 nhóm tuổi (`0-5`, `6-17`, `18-59`, `60+`), số căn hộ đang ở, hộ khẩu hiệu lực, hồ sơ tạm trú/tạm vắng hiệu lực và hồ sơ sắp hết hạn trong 7 ngày.
