# Báo cáo kiểm thử – BlueMoon-FMS

> File chung của nhóm, mỗi người viết một mục. Dưới đây là **mục của Người 2 (Linh) – Dân cư**.

---

## Mục 2 – Dân cư (Căn hộ, Hộ khẩu, Nhân khẩu) – Linh

### 2.1 Phạm vi
UC04 Quản lý hộ khẩu, UC05 Quản lý nhân khẩu (trừ import Excel), UC07 Tra cứu & lịch sử biến động; 11 API trong `residence/adapters/inbound/`; 6 màn hình trong `frontend/src/features/residence/`.

### 2.2 Tổng hợp test case

| Loại | File | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-02-dan-cu.md` | 22 | 8 (bằng unit test) | 8 | 0 | 14 |
| Giao diện | `ui-testcases-02-dan-cu.md` | 30 | 0 | – | – | 30 |
| Tích hợp | `integration-testcases-02-dan-cu.md` | 8 | 0 (thiếu PostgreSQL) | – | – | 8 |
| **Tổng** | | **60** | **8** | **8** | **0** | **52** |

Ghi chú: 8 ca chức năng được tính là "đã chạy" vì có 2 hàm unit test kiểm tra và cả 2 đều đạt (`test_household_code_and_split_rule`: FT-DC-01..03; `test_resident_validation_and_br05_rules`: FT-DC-08, 09, 13, 14, 15). 5 ca thuộc test integration (FT-DC-06, 07, 20, 21, 22) chưa tính vì test bị skip. Chi tiết: `ket-qua/02-dan-cu.md`.

### 2.3 Kết quả test tự động
6 passed · 1 skipped · 0 failed (14/12/2026, Python 3.14.3, commit `958ef52`).

### 2.4 Lỗi / rủi ro phát hiện khi đọc code

| # | Mô tả | Mức độ | Đề xuất |
|---|---|---|---|
| R1 | Ô chọn "Chủ hộ mới" trong hộp thoại Đổi chủ hộ liệt kê cả người đã chuyển đi / đã mất; backend có chặn nhưng người dùng chỉ biết sau khi bấm Xác nhận | Thấp | Lọc danh sách theo trạng thái còn cư trú ngay trên giao diện |
| R2 | Đổi chủ hộ, tách hộ, chuyển đi của chủ hộ chưa có test integration tự động | Trung bình | Bổ sung IT-DC-06, 07, 08 vào `test_sprint1_e2e.py` hoặc file mới |
| R3 | Unit test chưa kiểm tra họ tên quá ngắn và giới tính không hợp lệ dù `validate_resident_payload` có xử lý | Thấp | Thêm 2 dòng `pytest.raises` vào `test_resident_validation_and_br05_rules` |
| R4 | Test integration chỉ chạy khi có PostgreSQL nên dễ bị bỏ qua khi chạy trên máy cá nhân | Trung bình | Chạy trong CI có dịch vụ PostgreSQL |

### 2.5 Kết luận
Các quy tắc cốt lõi của phần Dân cư (BR01, BR02, BR05, định dạng CCCD, sinh mã hộ) đã có test tự động và **đều đạt**. Cần chạy bổ sung test integration với PostgreSQL và 30 ca UI trước khi kết luận phần này đạt toàn bộ.
