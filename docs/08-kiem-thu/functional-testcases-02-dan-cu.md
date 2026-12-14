# Test case chức năng – Phần Dân cư

> Người viết: **Linh (Người 2)** · Phạm vi: nghiệp vụ căn hộ, hộ khẩu, nhân khẩu (UC04, UC05, UC07).
> Cột "Tự động hóa" ghi hàm test pytest có sẵn kiểm tra ca đó (nếu có). Ca không có hàm tự động được kiểm thử qua API (Swagger `/api/docs`) hoặc giao diện.

| Mã TC | Chức năng | Dữ liệu vào | Kết quả mong đợi | Quy tắc | Tự động hóa |
|---|---|---|---|---|---|
| FT-DC-01 | Sinh mã hộ đầu tiên | Căn hộ A101, chưa có hộ nào | Mã `HK-A101` | — | `test_household_code_and_split_rule` |
| FT-DC-02 | Sinh mã hộ tiếp theo | Căn hộ A101 đã có 1 hộ (đã đóng) | Mã `HK-A101-2` | — | `test_household_code_and_split_rule` |
| FT-DC-03 | Tách hộ vào căn đã có hộ hiệu lực | Căn đích có hộ `HIEU_LUC` | `ConflictError` (409) | BR01 | `test_household_code_and_split_rule` |
| FT-DC-04 | Tách hộ vào căn trống | Căn đích `TRONG`, danh sách có chủ hộ mới | Hộ mới `HIEU_LUC`, căn đích `DANG_O`, lịch sử TACH_HO + LAP_MOI | BR01 | (qua API) |
| FT-DC-05 | Tách hộ thiếu chủ hộ mới | `member_ids` không chứa `new_chu_ho_id` | Lỗi 422 "phải bao gồm chủ hộ mới" | BR02 | (qua API) |
| FT-DC-06 | Lập hộ trên căn đã có hộ | Căn A101 đang có hộ hiệu lực | 409 BR01 | BR01 | `test_sprint1_e2e` (bước lập trùng) |
| FT-DC-07 | Lập hộ hợp lệ | Căn trống + chủ hộ đủ thông tin | 201; chủ hộ là nhân khẩu `THUONG_TRU`; căn → `DANG_O`; lịch sử LAP_MOI | BR01, BR02 | `test_sprint1_e2e` |
| FT-DC-08 | CCCD sai định dạng | `so_cccd = "12345"` | Lỗi "Số CCCD phải gồm đúng 12 chữ số" | — | `test_resident_validation_and_br05_rules` |
| FT-DC-09 | CCCD để trống (trẻ em) | `so_cccd = ""` | Hợp lệ, lưu NULL | — | `test_resident_validation_and_br05_rules` |
| FT-DC-10 | CCCD trùng người đang cư trú | CCCD đã có ở nhân khẩu `THUONG_TRU` khác | 409 "Số CCCD đã tồn tại" | — | (qua API) |
| FT-DC-11 | Họ tên quá ngắn | `ho_ten = "A"` | Lỗi "ít nhất 2 ký tự" | — | (qua API – unit test chưa kiểm tra ca này) |
| FT-DC-12 | Giới tính không hợp lệ | `gioi_tinh = "X"` | Lỗi "Giới tính không hợp lệ" | — | (qua API – unit test chưa kiểm tra ca này) |
| FT-DC-13 | Ngày sinh ở tương lai | `ngay_sinh` > hôm nay | Lỗi "Ngày sinh không được lớn hơn ngày hiện tại" | — | `test_resident_validation_and_br05_rules` |
| FT-DC-14 | Chủ hộ chuyển đi | Nhân khẩu đang là chủ hộ → `DA_CHUYEN_DI` | Lỗi "đổi chủ hộ trước" | BR02, BR05 | `test_resident_validation_and_br05_rules` |
| FT-DC-15 | Thành viên chuyển đi / khai tử | Không phải chủ hộ → `DA_CHUYEN_DI` hoặc `DA_MAT` + lý do | Thành công, bản ghi vẫn còn | BR05 | `test_resident_validation_and_br05_rules` |
| FT-DC-16 | Đổi chủ hộ sang người ngoài hộ | `new_chu_ho_id` thuộc hộ khác | Lỗi "không thuộc hộ khẩu này" | BR02 | (qua API) |
| FT-DC-17 | Đổi chủ hộ sang người đã chuyển đi | Người mới `DA_CHUYEN_DI` | Lỗi "không còn cư trú tại hộ" | BR02 | (qua API) |
| FT-DC-18 | Thêm căn hộ trùng mã | Mã đã tồn tại | 409 | — | (qua API) |
| FT-DC-19 | Thêm căn hộ diện tích ≤ 0 | `dien_tich_m2 = 0` | Lỗi "Diện tích căn hộ phải lớn hơn 0 m2" | — | (qua API) |
| FT-DC-20 | Che CCCD theo vai trò | Kế toán xem chi tiết hộ | CCCD dạng `********2345`; Tổ trưởng thấy đủ 12 số | NFR02, BR06 | `test_sprint1_e2e` |
| FT-DC-21 | CCCD lưu mã hóa | Kiểm tra cột `so_cccd_enc` trong CSDL | Bắt đầu bằng `v1:`, không chứa số thật | NFR02 | `test_sprint1_e2e` |
| FT-DC-22 | Sai vai trò | ADMIN gọi `GET /ho-khau` | 403 | BR06 | `test_sprint1_e2e` |

**Tổng:** 22 ca · 8 ca có unit test (đã chạy, đạt) · 5 ca có trong test integration (cần PostgreSQL) · 9 ca kiểm thử qua API / giao diện.
