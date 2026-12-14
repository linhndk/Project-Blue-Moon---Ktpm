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

---

## Phần 1 – Nền tảng, Đăng nhập & Phân quyền

### Tự động (bắt buộc)
- [ ] `pytest tests/unit/test_residence_and_identity.py tests/unit/test_security_hardening.py tests/unit/test_system_settings.py tests/unit/test_money_and_pii.py tests/unit/test_architecture_boundaries.py tests/unit/test_health_api.py -v` → tất cả PASSED
- [ ] (Nếu có PostgreSQL) `pytest tests/integration/test_sprint1_e2e.py -v` với `BLUEMOON_INTEGRATION_DB_URL` → PASSED
- [ ] Chạy `alembic upgrade head` trên CSDL trống rồi `python -m app.seed` hai lần → đúng 19 bảng + `CAU_HINH_HE_THONG`, không nhân đôi tài khoản ADMIN và rule Casbin

### Thủ công – đăng nhập, phân quyền & cấu hình
- [ ] Đăng nhập `admin@bluemoon-fms.local` / `BlueMoon@Admin2026!` → vào Tổng quan, góc phải hiện họ tên và nhãn vai trò "Quản trị viên"
- [ ] Sai mật khẩu 5 lần → lần thứ 5 báo "Tài khoản tạm khóa 15 phút do đăng nhập sai quá 5 lần."; ADMIN bật lại công tắc "Hoạt động" thì tài khoản đăng nhập được
- [ ] ADMIN gọi `GET /api/v1/ho-khau` → 403; TO_TRUONG gọi `GET /api/v1/admin/users` → 403 (BR06)
- [ ] Đăng xuất → dùng lại token cũ gọi `GET /api/v1/auth/me` → 401
- [ ] ADMIN mở `/quan-tri` thấy đủ 4 tab; TO_TRUONG và KE_TOAN mở `/quan-tri` → trang 403 "Không có quyền truy cập"
- [ ] Tab Cài đặt hệ thống: sửa "Tên tòa nhà" → tiêu đề trang Đăng nhập đổi theo; nhập Cổng SMTP `abc` → báo lỗi "phải là số nguyên dương"
- [ ] Tab Nhật ký hoạt động: không có số CCCD đầy đủ (chỉ dạng `********2345`) và có bản ghi Đăng nhập / Đăng xuất
