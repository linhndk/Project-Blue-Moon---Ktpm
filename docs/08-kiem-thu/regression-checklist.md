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

---

## Phần 5 – Tạm trú/vắng, Thống kê, Báo cáo, Nhắc nợ & Triển khai (Người 5 – Đỗ Tuấn Anh)

### Tự động (bắt buộc)
- [ ] `pytest tests/unit/test_residence_sprint2.py tests/unit/test_reporting_and_excel_imports.py -v` → tất cả PASSED (`test_temp_residence_rules_and_demographics`, `test_outbox_reminder_policy_and_email_template`, `test_excel_and_pdf_exporters`)
- [ ] (Nếu có PostgreSQL) `pytest tests/integration/test_sprint4_e2e.py -v` với `BLUEMOON_INTEGRATION_DB_URL` → PASSED

### Thủ công – tạm trú/vắng, thống kê, báo cáo & triển khai
- [ ] Đăng ký tạm trú dài hạn (`create_nhan_khau = true`) → tạo đồng thời `TAM_TRU_TAM_VANG` và `NHAN_KHAU` (`TAM_TRU`), thống kê `/thong-ke/dan-cu` tăng đúng
- [ ] Đăng ký tạm vắng → nhân khẩu chuyển `TAM_VANG`; bấm **Kết thúc** hồ sơ → nhân khẩu tự khôi phục `THUONG_TRU`
- [ ] Bật công tắc "Sắp hết hạn (≤ 7 ngày)" → chỉ hiển thị hồ sơ còn hiệu lực sắp đến `den_ngay`
- [ ] Gửi nhắc nợ đợt đang thu (`POST /dot-thu/{id}/nhac-no`) → chỉ gửi hộ còn nợ `> 0`, tôn trọng quota `300` thư/ngày; đợt `DA_KHOA` bị chặn `409` (BR08)
- [ ] Xuất `/bao-cao/thu-phi.xlsx`, `/bao-cao/thu-phi.pdf` bằng `KE_TOAN` và `/bao-cao/dan-cu.xlsx` bằng `TO_TRUONG` (che CCCD); `KE_TOAN` xuất dân cư bị chặn `403` (BR06)
- [ ] Đăng nhập `ADMIN`, `TO_TRUONG`, `KE_TOAN` vào Dashboard `/` → mỗi vai trò hiển thị đúng bộ KPI và bảng riêng
- [ ] Chạy `docker compose up -d --build` → đủ 8 container khỏe mạnh, mở được `http://127.0.0.1/` và `/grafana/` (có metric từ Prometheus & log từ Loki)
- [ ] Chạy thử `./scripts/backup_db.sh` và `./scripts/restore_db.sh` → phục hồi đủ `>= 20` bảng, không mất dữ liệu `TAI_KHOAN`, `CASBIN_RULE`

## Người 3 – Thu phí

- [ ] Kế toán mở được Thu phí. Vai trò ngoài phạm vi không gọi được API Thu phí.
- [ ] Tạo phương thức tính hợp lệ và cập nhật giá hoặc trạng thái sử dụng của khoản.
- [ ] Tạo đợt mới từ khoản đang dùng, kiểm tra số công nợ sinh theo hộ hiệu lực và khoản bắt buộc.
- [ ] Đổi giá danh mục và xác nhận giá của đợt cũ vẫn giữ nguyên.
- [ ] Thu một phần cho hộ có nợ cũ, kiểm tra phân bổ nợ cũ trước.
- [ ] Lập phiếu có khoản tự nguyện, kiểm tra dòng phân bổ riêng và tổng tiền.
- [ ] Thử lại yêu cầu với cùng `Idempotency-Key`, kiểm tra chỉ có một phiếu.
- [ ] Đối chiếu bản in phiếu với chi tiết hiển thị và công nợ sau khi thu.
- [ ] Hủy phiếu với lý do hợp lệ, kiểm tra trạng thái và số dư hoàn lại.
- [ ] Khóa đợt, kiểm tra chặn thu mới và hủy phiếu có phân bổ vào đợt đó.


## Phần 4 – Phương tiện, chỉ số và nhập Excel (Khanh)

- [ ] Kiểm tra đăng ký xe cho hộ hiệu lực và chặn biển đang gửi bị trùng.
- [ ] Ngưng gửi một xe và kiểm tra xe vẫn truy được theo trạng thái đã hủy.
- [ ] Tìm theo biển số hoặc căn hộ và đối chiếu kết quả.
- [ ] Nhập và cập nhật chỉ số theo căn hộ, dịch vụ và kỳ.
- [ ] Chặn chỉ số mới nhỏ hơn chỉ số cũ và kiểm tra lại bản ghi đã lưu.
- [ ] Tải và mở mẫu dân cư, xe, chỉ số và nợ đầu kỳ.
- [ ] Kiểm tra tệp có dòng sai, xác nhận lỗi theo dòng và không ghi dở.
- [ ] Chạy dry-run rồi nhập chính thức, đối soát số hộ, xe và số tiền nợ.
- [ ] Chạy lại Sprint 2 và Sprint 4 trên PostgreSQL test và lưu kết quả.
