# Kết quả chạy kiểm thử – Phần 1: Nền tảng, Đăng nhập & Phân quyền

> Người test: **Nguyễn Văn Lưu (Người 1)** · Ngày chạy: **14/12/2026**
> Mã nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS`, commit `958ef52`
> Môi trường chạy: **bản sao repo tham khảo (đủ mã nguồn backend)** · `uv` 0.11.26 · Python 3.12.13 · pytest 9.2.0 · PostgreSQL chạy trong Docker (`docker run postgres:latest`, cổng 55432) · bộ secret tạo bằng `scripts/init_dev_secrets.sh`.

## 1. Kết luận nhanh

| Loại | File test case | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-01-nen-tang-dang-nhap.md` | 16 | 16 | 16 | 0 | 0 |
| Giao diện | `ui-testcases-01-nen-tang-dang-nhap.md` | 40 | 0 | 0 | 0 | 40 |
| Tích hợp | `integration-testcases-01-nen-tang-dang-nhap.md` | 10 | 9 | 9 | 0 | 1 |
| **Tổng** | | **66** | **25** | **25** | **0** | **41** |

Phần chức năng và phần tích hợp **đã có kết quả thật** (hàm test tự động chạy trên bản sao đầy đủ mã nguồn của repo tham khảo). Phần giao diện **chưa chạy được** và ca IT-N1-10 chưa có test tự động — lý do ở mục 3.

## 2. Đã chạy những gì

| Lệnh | Kết quả thật |
|---|---|
| `uv run pytest tests/unit -q` | `31 passed, 1 warning in 2.22s` (toàn bộ unit test của repo tham khảo) |
| `uv run pytest tests/unit/test_residence_and_identity.py test_security_hardening.py test_system_settings.py test_money_and_pii.py test_architecture_boundaries.py test_health_api.py -q` | `20 passed in 0.88s` — 20 hàm test liên quan phần 1 (bao gồm 16 hàm dùng cho bảng FT-N1) |
| `BLUEMOON_INTEGRATION_DB_URL=postgresql+psycopg://postgres:postgres@127.0.0.1:55432/bluemoon_test uv run pytest tests/integration/test_sprint1_e2e.py -q` | `1 passed` — luồng `test_sprint1_identity_casbin_and_households_e2e` phủ 9 ca IT-N1-01…IT-N1-09 |
| `BLUEMOON_INTEGRATION_DB_URL=… uv run pytest tests/integration -q` | `3 passed, 1 failed` — 3 luồng sprint 1–3 đạt; `test_sprint4_vehicles_meters_outbox_stats_and_exports_e2e` lỗi (phần phương tiện/chỉ số/export của Người 4, **ngoài phạm vi phần 1**, cần người phụ trách kiểm tra) |

Ghi chú: các test trên chạy trên **bản sao repo tham khảo**, nơi có đủ `app/` (5 module), `alembic/`, `scripts/check_architecture.py`, `templates/`. Repo nhóm mới có phần của Người 1 và Người 2 nên chưa import được toàn bộ `app/main.py` (xem mục 3).

## 3. Những gì chưa chạy được và vì sao

| # | Nội dung chưa chạy | Lý do | Bằng chứng |
|---|---|---|---|
| 1 | 40 ca giao diện | Repo nhóm mới có `frontend/src/features/auth` + `features/admin` + `features/residence`; thiếu `features/billing`, `features/dashboard`, `shared/components/AppLayout` dùng chung bản đầy đủ và chưa cài `node_modules`; API cũng chưa dựng được vì thiếu module `billing`/`reporting` mà `app/main.py` có `include_router` | `grep include_router backend/app/main.py` → 5 router, trong đó `billing_router`, `reporting_router` chưa có trong repo nhóm |
| 2 | Ca IT-N1-10 (đổi mật khẩu thu hồi mọi phiên) | Use case `change_password` đã có trong code nhưng **chưa có test tích hợp** trong `test_sprint1_e2e.py` | `grep -n "change-password" backend/tests/integration/test_sprint1_e2e.py` → không có kết quả |
| 3 | `test_sprint4_e2e` | Lỗi khi chạy trên môi trường này (PostgreSQL `latest` thay vì 16, và phần này thuộc Người 4) | `1 failed` trong lần chạy `tests/integration` |

## 4. Bảng kết quả chi tiết

### 4.1 Nhóm chức năng – 16/16 đạt

| Mã | Hàm test | Kết quả |
|---|---|---|
| FT-N1-01 | `test_residence_and_identity.py::test_session_idle_timeout_and_lockout` | Đạt |
| FT-N1-02 | `test_residence_and_identity.py::test_password_strength_and_audit_sanitization` | Đạt |
| FT-N1-03 | `test_security_hardening.py::test_get_client_ip_prefers_authoritative_x_real_ip` | Đạt |
| FT-N1-04 | `test_security_hardening.py::test_validation_error_strips_input_and_overflow_returns_422` | Đạt |
| FT-N1-05 | `test_system_settings.py::test_system_settings_crud_and_validation` | Đạt |
| FT-N1-06 | `test_system_settings.py::test_initial_admin_password_resolution_requires_secret_in_prod` | Đạt |
| FT-N1-07 | `test_system_settings.py::test_editable_email_and_excel_template_samples` | Đạt |
| FT-N1-08 | `test_money_and_pii.py::test_money_arithmetic_exact_vnd` | Đạt |
| FT-N1-09 | `test_money_and_pii.py::test_pii_masking_and_log_scrubbing` | Đạt |
| FT-N1-10 | `test_money_and_pii.py::test_aes_hmac_cccd_roundtrip` | Đạt |
| FT-N1-11 | `test_architecture_boundaries.py::test_real_codebase_has_zero_architecture_errors` | Đạt |
| FT-N1-12 | `test_architecture_boundaries.py::test_ports_cannot_import_adapters_or_frameworks` | Đạt |
| FT-N1-13 | `test_architecture_boundaries.py::test_domain_and_application_reject_orm_and_frameworks` | Đạt |
| FT-N1-14 | `test_architecture_boundaries.py::test_cross_module_outbound_warns_if_baselined_and_fails_if_new` | Đạt |
| FT-N1-15 | `test_architecture_boundaries.py::test_module_cycles_fail_hard_and_size_smells_warn` | Đạt |
| FT-N1-16 | `test_health_api.py::test_health_and_metrics_endpoints` | Đạt |

5 hàm test còn lại trong 20 hàm đã chạy thuộc phần khác (2 hàm export/Excel của Người 4, `test_household_code_and_split_rule`, `test_read_validated_xlsx_rejects_bad_extensions_magic_and_size`, `test_excel_importers_reject_formula_injection_numeric_formulas_and_xxe`) — chạy đạt nhưng không tính vào 16 ca của phần 1.

### 4.2 Nhóm giao diện – 40 ca chưa chạy

| Màn hình | Mã ca | Số ca | Kết quả |
|---|---|---|---|
| Đăng nhập (`LoginPage.tsx`) | UI-N1-01 … UI-N1-09 | 9 | Chưa chạy – app chưa dựng được trong môi trường nhóm |
| Khung trang Quản trị + tab Nhật ký (`AdminPage.tsx`) | UI-N1-10 … UI-N1-17 | 8 | Chưa chạy – app chưa dựng được trong môi trường nhóm |
| Tab Tài khoản nội bộ (`AdminUsersTab.tsx`) | UI-N1-18 … UI-N1-27 | 10 | Chưa chạy – app chưa dựng được trong môi trường nhóm |
| Tab Phân quyền theo vai trò (`AdminPoliciesTab.tsx`) | UI-N1-28 … UI-N1-33 | 6 | Chưa chạy – app chưa dựng được trong môi trường nhóm |
| Tab Cài đặt hệ thống (`AdminSettingsTab.tsx`) | UI-N1-34 … UI-N1-40 | 7 | Chưa chạy – app chưa dựng được trong môi trường nhóm |

### 4.3 Nhóm tích hợp – 9/10 đạt

| Mã | Luồng | Kết quả |
|---|---|---|
| IT-N1-01 | Đăng nhập ADMIN bằng tài khoản seed | Đạt (trong `test_sprint1_identity_casbin_and_households_e2e`) |
| IT-N1-02 | ADMIN bị chặn `GET /api/v1/ho-khau` (403, BR06) | Đạt |
| IT-N1-03 | ADMIN tạo tài khoản TO_TRUONG và KE_TOAN | Đạt |
| IT-N1-04 | Khóa tài khoản sau 5 lần sai mật khẩu | Đạt |
| IT-N1-05 | ADMIN mở khóa và tài khoản đăng nhập lại | Đạt |
| IT-N1-06 | TO_TRUONG bị chặn `GET /api/v1/admin/users` (403) | Đạt |
| IT-N1-07 | Che CCCD theo vai trò | Đạt |
| IT-N1-08 | CCCD mã hóa `v1:` trong CSDL, nhật ký không lộ số thô | Đạt |
| IT-N1-09 | Đăng xuất thu hồi phiên tức thì | Đạt |
| IT-N1-10 | Đổi mật khẩu thu hồi mọi phiên (đề xuất bổ sung) | Chưa chạy – chưa có test tự động |

## 5. Điều kiện và lệnh để chạy lại

```bash
# 1. Bản sao đầy đủ mã nguồn backend của repo tham khảo
cp -r thamkhao/backend /tmp/bt && cd /tmp/bt

# 2. Cài môi trường (Python 3.12 do uv tự tải) và chạy unit test
uv sync --python 3.12
uv run pytest tests/unit -q

# 3. PostgreSQL + secrets rồi chạy integration test
docker run -d --rm --name bm-pg -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=bluemoon_test -p 55432:5432 postgres:16-alpine
bash ../scripts/init_dev_secrets.sh ../secrets       # tạo ccdc_enc_key, jwt_secret, ...
BLUEMOON_INTEGRATION_DB_URL='postgresql+psycopg://postgres:postgres@127.0.0.1:55432/bluemoon_test' \
  uv run pytest tests/integration/test_sprint1_e2e.py -q
```

Muốn chạy ngay trong repo nhóm thì trước hết phải có đủ 5 module (billing, reporting của Người 3/Người 5) và `docker-compose.yml`, `infra/`, `scripts/`, `templates/`; sau đó `docker compose up -d --build`.

## 6. Rủi ro / điểm cần cải thiện phát hiện khi đọc code

| # | Mô tả | Mức độ | Đề xuất |
|---|---|---|---|
| R1 | Tab "Phân quyền theo vai trò": thêm lại quy tắc đã tồn tại thì server trả `{"added": false}` nhưng giao diện vẫn báo "Đã thêm quy tắc phân quyền." và bảng không thêm dòng | Trung bình | Đọc `data.added` trong `addPolicyMut.onSuccess` để báo đúng "Quy tắc đã tồn tại" |
| R2 | ADMIN có thể tự tắt công tắc "Hoạt động" hoặc tự hạ vai trò của chính mình trong tab Tài khoản nội bộ, dẫn tới tự khóa quyền quản trị (không còn ADMIN nào hoạt động) | Trung bình | Chặn thao tác trên chính tài khoản đang đăng nhập, hoặc yêu cầu còn ít nhất 1 ADMIN hoạt động |
| R3 | Tab Nhật ký hoạt động chỉ tải trang 1 (mặc định 20 dòng), không có phân trang và bộ lọc, dù API `GET /api/v1/admin/audit-logs` hỗ trợ `hanh_dong`, `doi_tuong`, `page`, `page_size` | Thấp | Thêm phân trang + bộ lọc theo hành động/đối tượng |
| R4 | `AdminUsersTab` không cho sửa "Họ tên" dù `PATCH /api/v1/admin/users/{id}` hỗ trợ `ho_ten` | Thấp | Bổ sung ô sửa họ tên hoặc bỏ khỏi phạm vi API |
| R5 | Trang `/login` không nằm trong `RequireAuth` và không tự chuyển hướng khi đã đăng nhập; người dùng đã có phiên vẫn thấy form đăng nhập | Thấp | Thêm `Navigate to="/"` khi `user` khác null |
| R6 | Chưa có test tự động ở mức unit cho `change_password` (thu hồi toàn bộ phiên) và cho `create_user`/`update_user`; chỉ có trong e2e cần PostgreSQL nên rất dễ bị bỏ qua | Trung bình | Thêm IT-N1-10 vào `test_sprint1_e2e.py`, hoặc unit test use case với repository giả |
| R7 | `IdentityPolicyConfig` có mặc định `idle_timeout_minutes = 15` trong khi `Settings.session_idle_timeout_minutes` và giao diện dùng 30 phút; hiện `bootstrap.py` có truyền giá trị từ Settings nên khớp, nhưng nếu ai đó khởi tạo use case trực tiếp sẽ lệch | Thấp | Bỏ giá trị mặc định 15 hoặc ghi chú rõ trong docstring |

## 7. Kết luận

Phần 1 có **66 ca** (16 chức năng, 40 giao diện, 10 tích hợp). **25 ca đã chạy và đạt**, 0 lỗi: 16/16 ca chức năng và 9/9 ca tích hợp thuộc luồng sprint 1 (đăng nhập, khóa tài khoản, phân quyền Casbin hai chiều, che/mã hóa CCCD, thu hồi phiên, nhật ký). 40 ca giao diện và ca IT-N1-10 còn chờ môi trường chạy đầy đủ (mục 3).
