# Regression checklist – BlueMoon-FMS

> File chung của nhóm, mỗi người một mục. Chạy lại checklist này **mỗi khi có thay đổi code** trước khi gộp vào nhánh chính.
> Dưới đây là **mục của Người 2 (Linh) – Dân cư**.

---

## Mục 2 – Dân cư

### Tự động (bắt buộc)
- [ ] `pytest tests/unit/test_residence_and_identity.py tests/unit/test_residence_sprint2.py -v` → tất cả PASSED
- [ ] (Nếu có PostgreSQL) `pytest tests/integration/test_sprint1_e2e.py -v` → PASSED
- [ ] `pytest tests/unit/test_architecture_boundaries.py` → domain residence không import framework

### Thủ công – luồng chính (Tổ trưởng)
- [ ] Thêm căn hộ mới → trạng thái Trống
- [ ] Lập hộ khẩu cho căn trống → mã `HK-<căn hộ>`, căn hộ chuyển Đang ở
- [ ] Lập hộ lần 2 cho cùng căn → bị chặn (BR01)
- [ ] Thêm nhân khẩu người lớn (có CCCD) và trẻ em (không CCCD)
- [ ] Đổi chủ hộ → lịch sử có DOI_CHU_HO
- [ ] Tách hộ sang căn trống → hộ mới xuất hiện, lịch sử TACH_HO + LAP_MOI
- [ ] Chuyển thành viên sang Đã chuyển đi → người vẫn còn trong danh sách (BR05)
- [ ] Chuyển chủ hộ sang Đã mất → bị chặn (BR02/BR05)
- [ ] Tìm nhân khẩu theo 4 số cuối CCCD → đúng kết quả

### Thủ công – phân quyền & bảo mật
- [ ] Kế toán: xem được danh sách và chi tiết hộ, không có nút thêm / sửa, CCCD bị che
- [ ] ADMIN: không thấy menu Hộ khẩu; gọi `/api/v1/ho-khau` → 403
- [ ] Không có nút / API xóa hộ khẩu hay nhân khẩu
