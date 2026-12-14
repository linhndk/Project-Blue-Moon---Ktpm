# Kết quả chạy kiểm thử – Phần Dân cư

> Người chạy: **Linh (Người 2)** · Ngày chạy: 14/12/2026
> Mã nguồn: repo tham khảo `oneshot1080/BlueMoon-FMS`, commit `958ef52`
> Môi trường: Windows 11, Python 3.14.3, thư viện cài theo `backend/pyproject.toml`, **không có PostgreSQL**

## Lệnh đã chạy (trong thư mục `backend/`)

```bash
pytest tests/unit/test_residence_and_identity.py tests/unit/test_residence_sprint2.py tests/integration/test_sprint1_e2e.py -v
```

## Kết quả

| # | Test | Kết quả |
|---|---|---|
| 1 | `test_residence_and_identity.py::test_household_code_and_split_rule` | ✅ PASSED |
| 2 | `test_residence_and_identity.py::test_session_idle_timeout_and_lockout` | ✅ PASSED |
| 3 | `test_residence_and_identity.py::test_password_strength_and_audit_sanitization` | ✅ PASSED |
| 4 | `test_residence_sprint2.py::test_resident_validation_and_br05_rules` | ✅ PASSED |
| 5 | `test_residence_sprint2.py::test_temp_residence_rules_and_demographics` | ✅ PASSED |
| 6 | `test_residence_sprint2.py::test_excel_migration_templates_and_parser` | ✅ PASSED |
| 7 | `integration/test_sprint1_e2e.py::test_sprint1_identity_casbin_and_households_e2e` | ⏭️ SKIPPED |

**Tổng: 6 passed, 1 skipped, 0 failed – 5,81 giây.** Có 1 cảnh báo `StarletteDeprecationWarning` (thư viện báo hàm sắp bị bỏ, không ảnh hưởng kết quả).

## Ghi chú

- Test integration bị **bỏ qua (skipped)** vì cần PostgreSQL thật: test chỉ chạy khi có biến môi trường `BLUEMOON_INTEGRATION_DB_URL`. Muốn chạy: bật CSDL bằng `docker compose up -d db`, đặt biến môi trường trỏ tới CSDL test rồi chạy lại lệnh trên.
- Test 2, 3 (đăng nhập) và 5, 6 (tạm trú, import Excel) nằm chung file với phần dân cư nên chạy cùng; chúng thuộc phần của Người 1, Người 5 và Người 4.
- 30 UI test case (`ui-testcases-02-dan-cu.md`) **chưa chạy trên giao diện**; cột Thực tế / Đạt? để trống cho tới khi chạy app.
