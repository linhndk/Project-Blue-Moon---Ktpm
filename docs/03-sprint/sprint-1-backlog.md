# Sprint Backlog – Sprint 1: Xác thực, RBAC, Hộ khẩu & Giám sát nền

> Người viết: **Nguyễn Văn Lưu (Người 1)** · Thời gian theo D03: **19/10/2026 – 01/11/2026** (T5–T6)
> Nguồn: D03 mục "Bước 2-1. Kế hoạch tổng thể" (dòng *Sprint 1 (T5–T6): Xác thực, RBAC, Hộ khẩu & Giám sát nền* – sản phẩm đầu ra *Increment v0.1, gồm `PHIEN_DANG_NHAP`, `CASBIN_RULE`, kèm Sprint Review & JSON logging*), `docs/02-backlog/product-backlog.md`, quy định DoD *mỗi story ≤ 5 SP* nên PBI-04 (8 SP) được tách nhỏ.
> Cột **Trạng thái**: `[x]` = đã có trong mã nguồn repo tham khảo (commit `958ef52`); `[ ]` = chưa có.

| Mã PBI | User story / chức năng | Ưu tiên | Điểm | Sprint | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| PBI-01 | Đăng nhập bằng email + mật khẩu, cấp JWT, khóa 15 phút sau 5 lần sai | Cao | 5 | 1 | [x] | `POST /api/v1/auth/jwt/login`; `use_cases.py::login`, `session_policy.check_login_lockout`, `security_adapters.Argon2PasswordHasher`; bảng `PHIEN_DANG_NHAP` |
| PBI-02 | Đổi mật khẩu, đăng xuất, hết phiên sau 30 phút không thao tác | TB | 3 | 1 | [x] | `POST /api/v1/auth/logout`, `/auth/change-password`, `GET /auth/me`; `is_session_valid`, `revoke_all_for_user`; `authContext.tsx` (cảnh báo 28 phút, tự đăng xuất 30 phút) |
| PBI-03 | Quản lý tài khoản cán bộ: tạo, đổi vai trò, khóa/mở khóa | Cao | 3 | 1 | [x] | `GET/POST /api/v1/admin/users`, `PATCH /api/v1/admin/users/{user_id}`; `AdminUsersTab.tsx`; mở khóa đặt lại `failed_attempts`, `locked_until` |
| PBI-03 | Phân quyền PyCasbin: xem, thêm, xóa rule trong `CASBIN_RULE` | Cao | 2 | 1 | [x] | `/api/v1/admin/casbin-policies` (GET/POST/DELETE); `CasbinPolicyEngine`, `casbin_model.conf`, 53 rule mặc định trong `seed.py`; `AdminPoliciesTab.tsx` |
| PBI-04 | *(Người 2)* Thêm / xem căn hộ | Cao | 2 | 1 | [x] | `GET/POST /api/v1/can-ho` – chi tiết ở `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-04 | *(Người 2)* Lập hộ khẩu kèm chủ hộ (BR01, 1 transaction) | Cao | 3 | 1 | [x] | `POST /api/v1/ho-khau` – chi tiết ở `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-04 | *(Người 2)* Đổi chủ hộ, tách hộ, lịch sử biến động | Cao | 3 | 1 | [x] | `POST /api/v1/ho-khau/{id}/doi-chu-ho`, `/tach-ho` – chi tiết ở `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-18 | Nhật ký truy cập & giám sát: tra cứu `NHAT_KY_TRUY_CAP`, mở Grafana | TB | 3 | 1 | [x] | `GET /api/v1/admin/audit-logs`; `PostgresAuditAdapter`, `query_audit_logs`, `pii_masker`; tab "Nhật ký hoạt động" + nút "Bảng điều khiển hệ thống" |

**Tổng Sprint 1: 24/24 SP** (PBI-01 5 · PBI-02 3 · PBI-03 5 · PBI-04 8 · PBI-18 3), khớp cam kết sprint trong D03 – Increment v0.1.

## Việc phát sinh trong Sprint 1 (không có PBI riêng trong D03)

| Hạng mục | Điểm | Trạng thái | Ghi chú |
|---|---|---|---|
| Cấu hình hệ thống `CAU_HINH_HE_THONG` + `GET /api/v1/system/config` + `GET/PATCH /api/v1/admin/settings` | – | [x] | Thêm bằng migration `0002_system_settings_table` (sau `0001_initial_19_tables`); 16 khóa chỉnh được, 8 khóa công khai; tab "Cài đặt hệ thống" |
| Ghi nhật ký cho thao tác cấu hình | – | [x] | `update_system_settings_with_audit` ghi `UPDATE CAU_HINH_HE_THONG` kèm danh sách khóa |

## Việc còn lại của Sprint 1

| # | Việc | Ưu tiên |
|---|---|---|
| 1 | Chạy `integration/test_sprint1_e2e.py::test_sprint1_identity_casbin_and_households_e2e` với PostgreSQL thật (`BLUEMOON_INTEGRATION_DB_URL`) | Cao |
| 2 | Kiểm thử giao diện 7 màn hình của `docs/05-prototype/01-nen-tang-dang-nhap/` trên trình duyệt | Cao |
| 3 | Bổ sung unit test cho `create_user` (email trùng → 409) và `add_policy` (vai trò sai → 422) | Trung bình |

**Tổng kết phần Người 1 – Sprint 1: 4/4 PBI hoàn thành** (PBI-01, PBI-02, PBI-03, PBI-18) = **16/24 SP** của sprint; đã đánh dấu `[x]` cho cả 5 dòng thuộc 4 PBI này.

## Phần Người 5 (Đỗ Tuấn Anh) trong Sprint 1

Không có PBI nghiệp vụ tạm trú/vắng hay báo cáo trong Sprint 1 (0/24 SP). Việc của Người 5 trong giai đoạn khởi tạo – Sprint 1 là chuẩn bị và kiểm chứng hạ tầng triển khai (`docker-compose.yml` 8 container, Nginx, LGTM, `scripts/init_dev_secrets.sh`, `backup_db.sh`).

**Tổng kết phần Người 5 – Sprint 1:** **0/0 PBI nghiệp vụ** (hạ tầng triển khai đã có đủ trong mã nguồn).

## Phạm vi Người 3 – Huynh Thanh Tuan

Mục tiêu Sprint 1 theo D03 là hoàn thành xác thực, RBAC, hộ khẩu và giám sát nền, tạo Increment v0.1. Bảng tổng đã ghi PBI và Story Point của các bên phụ trách. Người 3 chưa có PBI Thu phí trong Sprint 1, nên số điểm phần Thu phí là **0 SP**.

| PBI liên quan | Người phụ trách theo backlog | Vai trò đối với Thu phí | Trạng thái đối chiếu |
| --- | --- | --- | --- |
| PBI-03 | Người 1 | Phân quyền Kế toán để dùng các API Thu phí ở sprint sau. | Đã có trong mã nguồn |
| PBI-04 | Người 2 | Cung cấp dữ liệu căn hộ, diện tích và hộ khẩu hiệu lực để sinh công nợ. | Đã có trong mã nguồn |

Các PBI Thu phí được theo dõi từ Sprint 3. [Product Backlog](../02-backlog/product-backlog.md)

### Kiểm tra trạng thái Sprint 1 theo phạm vi Thu phí

Không có PBI Thu phí để đánh dấu trong Sprint 1. PBI-03 và PBI-04 là phụ thuộc đã có trong mã nguồn, do Người 1 và Người 2 cập nhật trạng thái ở bảng chung.
