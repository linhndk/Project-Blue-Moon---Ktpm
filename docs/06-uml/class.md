# Sơ đồ lớp (Class Diagram) – 5 module

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Nguồn: mã nguồn repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`), các file `*/domain/entities.py`, `identity/domain/session_policy.py`, `shared/domain/`, `shared/application/ports.py`.
> Mỗi module một sơ đồ. Chỉ vẽ **lõi nghiệp vụ** (domain + port + use case); phần ORM/router/UI không đưa vào để sơ đồ đọc được. Kiểu dữ liệu ghi gọn (`UUID`, `datetime`, `int`, `dict`…).

| # | Module | Thư mục | Lớp / hàm nghiệp vụ chính |
|---|---|---|---|
| 1 | Identity (đăng nhập, tài khoản, phân quyền) | `backend/app/modules/identity/domain/` + `application/ports.py` | `UserAccount`, `AuthSession`, `IdentityUseCases`, `session_policy.py` |
| 2 | Residence (căn hộ, hộ khẩu, nhân khẩu) | `backend/app/modules/residence/domain/` | `Apartment`, `Household`, `Resident`, `HouseholdHistory`, `TempResidenceRecord` |
| 3 | Billing (thu phí) | `backend/app/modules/billing/domain/` | `FeeType`, `BillingPeriod`, `HouseholdDebt`, `Receipt`, `ReceiptLine`, hàm tính/phân bổ tiền |
| 4 | Audit (nhật ký kiểm toán) | `backend/app/modules/audit/` + `shared/application/ports.py` | `AuditPort` (cổng), `PostgresAuditAdapter`, `NhatKyTruyCapORM` |
| 5 | Reporting + Shared (báo cáo, nhắc nợ, dùng chung) | `backend/app/modules/reporting/domain/` + `backend/app/shared/` | `PlannedReminder`, `Money`, `DomainException`, `UnitOfWorkPort` |

---

## 1. Module Identity – tài khoản, phiên đăng nhập, phân quyền

```mermaid
classDiagram
    class UserAccount {
        <<dataclass>>
        +UUID id
        +str email
        +str hashed_password
        +str ho_ten
        +str vai_tro
        +bool is_active
        +int failed_attempts
        +datetime locked_until
    }

    class AuthSession {
        <<dataclass>>
        +UUID id
        +UUID tai_khoan_id
        +UUID jti
        +datetime last_activity_at
        +datetime expires_at
        +datetime revoked_at
        +str ip_address
    }

    class SessionPolicy {
        <<module session_policy>>
        +is_session_valid(last_activity_at, expires_at, revoked_at, idle_timeout_minutes) bool
        +should_touch_activity(last_activity_at, min_interval_seconds) bool
        +check_login_lockout(locked_until) None
        +validate_password_strength(password) None
        +VALID_ROLES frozenset
    }

    class IdentityPolicyConfig {
        <<dataclass frozen>>
        +int max_failed_attempts
        +int lockout_minutes
        +int session_hours
        +int idle_timeout_minutes
    }

    class IdentityUseCases {
        -IdentityPolicyConfig _cfg
        +authenticate_token(token) tuple
        +login(email, password, client_ip) tuple
        +logout(user_id, jti, client_ip) None
        +change_password(user_id, old_password, new_password, client_ip) None
        +list_users() list
        +create_user(actor_id, email, password, ho_ten, vai_tro, client_ip) UserAccount
        +update_user(actor_id, target_user_id, ho_ten, vai_tro, is_active, client_ip) UserAccount
        +list_policies() list
        +add_policy(actor_id, sub, obj, act, client_ip) bool
        +remove_policy(actor_id, sub, obj, act, client_ip) bool
        -_apply_user_updates(user, ho_ten, vai_tro, is_active) tuple
    }

    class UserRepositoryPort {
        <<interface>>
        +get_by_email(email) UserAccount
        +get_by_id(user_id) UserAccount
        +list_all() list
        +add(user) None
        +save(user) None
    }

    class SessionRepositoryPort {
        <<interface>>
        +get_by_jti(jti) AuthSession
        +add(session_row) None
        +mark_revoked(jti, revoked_at) None
        +touch_activity(jti, last_activity_at) None
        +revoke_all_for_user(user_id, revoked_at) None
    }

    class PasswordHasherPort {
        <<interface>>
        +hash(raw_password) str
        +verify(raw_password, hashed_password) bool
    }

    class TokenServicePort {
        <<interface>>
        +create_access_token(user_id, jti, expires_at) str
        +decode_access_token(token) tuple
    }

    class PolicyEnginePort {
        <<interface>>
        +enforce(user_id, obj, act) bool
        +sync_user_role(user_id, role) None
        +list_policies() list
        +add_policy(sub, obj, act) bool
        +remove_policy(sub, obj, act) bool
    }

    class AuditPort {
        <<interface>>
        +record(tai_khoan_id, hanh_dong, doi_tuong, du_lieu_thay_doi, dia_chi_ip) None
    }

    UserAccount "1" --> "0..*" AuthSession : có phiên
    IdentityUseCases --> UserRepositoryPort
    IdentityUseCases --> SessionRepositoryPort
    IdentityUseCases --> PasswordHasherPort
    IdentityUseCases --> TokenServicePort
    IdentityUseCases --> PolicyEnginePort
    IdentityUseCases --> AuditPort
    IdentityUseCases ..> UserAccount : đọc / ghi
    IdentityUseCases ..> AuthSession : tạo / thu hồi
    IdentityUseCases ..> SessionPolicy : dùng quy tắc
    IdentityUseCases --> IdentityPolicyConfig : cấu hình
    SessionRepositoryPort ..> AuthSession
    UserRepositoryPort ..> UserAccount
```

**Ghi chú.**
- `UserAccount` và `AuthSession` là `@dataclass` thuần Python, **không** kế thừa SQLAlchemy — ORM tương ứng (`TaiKhoanORM`, `PhienDangNhapORM`) nằm ở `adapters/outbound/models.py` và được mapper chuyển đổi, nhờ vậy lõi không phụ thuộc framework.
- Quy tắc bảo mật tách riêng thành `session_policy.py` (hàm thuần, test được không cần DB): hết hạn tuyệt đối, hết hạn do không thao tác (`is_session_valid`), khóa 15 phút sau 5 lần sai (`check_login_lockout`), độ mạnh mật khẩu (`validate_password_strength`).
- `PolicyEnginePort` do `CasbinPolicyEngine` cài đặt (PyCasbin + bảng `CASBIN_RULE`); `AuditPort` do `PostgresAuditAdapter` cài đặt. Việc nối Port ↔ Adapter làm ở `app/bootstrap.py`.
- `VALID_ROLES = {"ADMIN", "TO_TRUONG", "KE_TOAN"}` là nguồn sự thật duy nhất cho danh sách vai trò ở tầng domain (CSDL có `CHECK ck_tai_khoan_vai_tro` chặn lần cuối).

---

## 2. Module Residence – căn hộ, hộ khẩu, nhân khẩu

```mermaid
classDiagram
    class Apartment {
        <<dataclass>>
        +int id
        +str ma_can_ho
        +int tang
        +float dien_tich_m2
        +str trang_thai
    }

    class Household {
        <<dataclass>>
        +int id
        +str ma_ho_khau
        +int can_ho_id
        +int chu_ho_id
        +date ngay_lap
        +str trang_thai
        +str ghi_chu
    }

    class Resident {
        <<dataclass>>
        +int id
        +int ho_khau_id
        +str ho_ten
        +date ngay_sinh
        +str gioi_tinh
        +str so_cccd_enc
        +str so_cccd_hmac
        +str so_cccd_last4
        +str quan_he_chu_ho
        +str email_lien_he
        +str trang_thai
    }

    class HouseholdHistory {
        <<dataclass frozen>>
        +int id
        +int ho_khau_id
        +str loai_bien_dong
        +str noi_dung
        +UUID nguoi_thuc_hien_id
        +datetime thoi_diem
    }

    class TempResidenceRecord {
        <<dataclass>>
        +int id
        +int nhan_khau_id
        +int can_ho_id
        +str ho_ten_khach
        +str so_cccd_khach_enc
        +str so_cccd_khach_last4
        +str loai
        +date tu_ngay
        +date den_ngay
        +str ly_do
        +str trang_thai
    }

    class ResidenceRules {
        <<module rules>>
        +generate_household_code(ma_can_ho, existing_count_for_apartment) str
        +ensure_split_target_apartment_available(target_has_active_household) None
        +validate_cccd_format(raw_cccd) str
        +validate_resident_payload(ho_ten, ngay_sinh, gioi_tinh, trang_thai, as_of) None
        +ensure_resident_status_transition_allowed(is_current_head, target_status) None
        +validate_temp_residence_dates(tu_ngay, den_ngay) None
        +validate_temp_extension(current_trang_thai, tu_ngay, new_den_ngay) None
        +is_expiring_soon(den_ngay, as_of, within_days) bool
        +classify_age_group(ngay_sinh, as_of) str
        +compute_resident_demographics(residents, as_of) dict
    }

    Apartment "1" --> "0..*" Household : có hộ khẩu
    Household "0..1" --> "1" Resident : chu_ho_id (chủ hộ)
    Household "1" --> "0..*" Resident : gồm nhân khẩu
    Household "1" --> "0..*" HouseholdHistory : ghi biến động
    Apartment "1" --> "0..*" TempResidenceRecord : tạm trú / tạm vắng
    Resident "0..1" --> "0..*" TempResidenceRecord : nhan_khau_id
    Household ..> ResidenceRules : BR01, BR02, BR05
    Resident ..> ResidenceRules : CCCD, trạng thái
```

**Ghi chú.**
- Quan hệ `Household "0..1" --> "1" Resident` (chủ hộ) là quan hệ vòng: hộ trỏ tới chủ hộ, chủ hộ lại thuộc hộ. Trong CSDL khoá ngoại `HO_KHAU.chu_ho_id` khai báo **DEFERRABLE INITIALLY DEFERRED** để tạo hộ và chủ hộ trong cùng một giao dịch.
- `Resident` không có thuộc tính `so_cccd` dạng rõ: chỉ có 3 cột `so_cccd_enc` (AES-GCM), `so_cccd_hmac` (băm tìm trùng), `so_cccd_last4` (hiển thị/tìm kiếm). Nhờ vậy đối tượng domain cũng không giữ số CCCD rõ.
- `HouseholdHistory` là `@dataclass(frozen=True)` — bản ghi lịch sử chỉ ghi thêm, không sửa.
- Toàn bộ quy tắc nằm ở `rules.py` dưới dạng hàm thuần (không import FastAPI/SQLAlchemy), được use case và unit test gọi trực tiếp.

---

## 3. Module Billing – khoản thu, đợt thu, công nợ, phiếu thu

```mermaid
classDiagram
    class FeeType {
        <<dataclass>>
        +int id
        +str ten_khoan_thu
        +str loai
        +str cach_tinh
        +str loai_dich_vu
        +int don_gia_mac_dinh
        +str don_vi
        +bool is_active
    }

    class PriceTierRecord {
        <<dataclass>>
        +int id
        +int khoan_thu_id
        +str doi_tuong
        +int bac_tu
        +int bac_den
        +int don_gia
    }

    class BillingPeriod {
        <<dataclass>>
        +int id
        +str ten_dot
        +str ky_thang
        +date ngay_bat_dau
        +date han_nop
        +str trang_thai
    }

    class PeriodFeeSnapshot {
        <<dataclass>>
        +int dot_thu_id
        +int khoan_thu_id
        +int don_gia_ap_dung
        +dict bang_gia_snapshot
    }

    class HouseholdDebt {
        <<dataclass>>
        +int id
        +int dot_thu_id
        +int ho_khau_id
        +int khoan_thu_id
        +int so_tien_phai_nop
        +int so_tien_da_nop
        +str trang_thai
    }

    class Receipt {
        <<dataclass>>
        +int id
        +str ma_phieu_thu
        +int dot_thu_id
        +int ho_khau_id
        +int tong_tien_nop
        +str hinh_thuc_nop
        +datetime ngay_nop
        +UUID nguoi_thu_id
        +str trang_thai
        +str ly_do_huy
        +int phieu_goc_id
        +str idempotency_key
    }

    class ReceiptLine {
        <<dataclass>>
        +int id
        +int phieu_thu_id
        +int cong_no_id
        +int khoan_thu_id
        +int so_tien_phan_bo
    }

    class MeterReading {
        <<dataclass>>
        +int id
        +int can_ho_id
        +str ky_thang
        +str loai_dich_vu
        +int chi_so_cu
        +int chi_so_moi
        +str ghi_chu_goi
    }

    class Vehicle {
        <<dataclass>>
        +int id
        +int ho_khau_id
        +str loai_xe
        +str bien_so
        +date ngay_bat_dau
        +str trang_thai
    }

    class ApartmentRef {
        <<dataclass frozen projection>>
        +int id
        +str ma_can_ho
        +Decimal dien_tich_m2
    }

    class HouseholdRef {
        <<dataclass frozen projection>>
        +int id
        +str ma_ho_khau
        +int can_ho_id
        +str trang_thai
    }

    class PriceTier {
        <<dataclass frozen>>
        +str doi_tuong
        +int bac_tu
        +int bac_den
        +int don_gia
    }

    class OpenDebtItem {
        <<dataclass frozen>>
        +int cong_no_id
        +int dot_thu_id
        +int khoan_thu_id
        +int so_tien_phai_nop
        +int so_tien_da_nop
        +bool is_dot_locked
        +con_lai int
    }

    class AllocationLine {
        <<dataclass frozen>>
        +int cong_no_id
        +int khoan_thu_id
        +int so_tien_phan_bo
    }

    class DebtUpdate {
        <<dataclass frozen>>
        +int cong_no_id
        +int so_tien_da_nop_moi
        +str trang_thai_moi
    }

    class BillingDomainServices {
        <<module calculator va allocator>>
        +calculate_by_area(dien_tich_m2, don_gia_m2) Money
        +calculate_by_vehicles(vehicle_counts, tiers) Money
        +calculate_by_meter(chi_so_cu, chi_so_moi, don_gia_mac_dinh, tiers, goi_cuoc) Money
        +resolve_debt_status(so_tien_phai_nop, so_tien_da_nop) str
        +allocate_payment(so_tien_nop_bat_buoc, open_debts, voluntary_items) tuple
        +reverse_payment_allocations(receipt_lines, current_debts) list
    }

    FeeType "1" --> "0..*" PriceTierRecord : bảng giá bậc thang
    FeeType "1" --> "0..*" PeriodFeeSnapshot : chốt giá trong đợt
    BillingPeriod "1" --> "0..*" PeriodFeeSnapshot
    BillingPeriod "1" --> "0..*" HouseholdDebt : sinh công nợ
    FeeType "1" --> "0..*" HouseholdDebt
    Receipt "1" --> "1..*" ReceiptLine : phân bổ
    HouseholdDebt "0..1" --> "0..*" ReceiptLine : được trả
    Receipt "0..1" --> "0..*" Receipt : phieu_goc_id (phiếu hủy)
    BillingDomainServices ..> PriceTier
    BillingDomainServices ..> OpenDebtItem
    BillingDomainServices ..> AllocationLine
    BillingDomainServices ..> DebtUpdate
    BillingDomainServices ..> ApartmentRef
    BillingDomainServices ..> HouseholdRef
```

**Ghi chú.**
- `ApartmentRef` / `HouseholdRef` là **projection** chỉ đọc của module khác: billing không truy vấn thẳng bảng `CAN_HO`/`HO_KHAU` ở tầng domain mà nhận dữ liệu qua cổng (`HouseholdContextQueryPort`), giữ ranh giới module.
- Tiền dùng `Money` (`shared/domain/money.py`) — số nguyên VNĐ, không dùng `float`, tránh sai số làm tròn.
- `resolve_debt_status` / `allocate_payment` là hàm thuần nên unit test được toàn bộ quy tắc BR04 (nộp một phần, nộp thừa, hủy phiếu) mà không cần CSDL.
- `PeriodFeeSnapshot.bang_gia_snapshot` lưu JSONB: giá tại thời điểm chốt đợt, để sửa bảng giá sau này không làm sai phiếu thu cũ.

---

## 4. Module Audit – nhật ký kiểm toán

```mermaid
classDiagram
    class AuditPort {
        <<interface shared>>
        +record(tai_khoan_id, hanh_dong, doi_tuong, du_lieu_thay_doi, dia_chi_ip) None
    }

    class PostgresAuditAdapter {
        +record(tai_khoan_id, hanh_dong, doi_tuong, du_lieu_thay_doi, dia_chi_ip) None
    }

    class NhatKyTruyCapORM {
        <<ORM table NHAT_KY_TRUY_CAP>>
        +int id
        +UUID tai_khoan_id
        +str hanh_dong
        +str doi_tuong
        +dict du_lieu_thay_doi
        +str dia_chi_ip
        +datetime thoi_diem
    }

    class AuditQuery {
        <<module pg_audit>>
        +query_audit_logs(session, hanh_dong, doi_tuong, page, page_size) tuple
    }

    class PiiMasker {
        <<module shared/domain/pii_masker>>
        +sanitize_audit_payload(data) object
        +scrub_pii_text(text) str
        +mask_cccd(cccd) str
    }

    class IdentityUseCases {
        <<dùng AuditPort>>
    }

    AuditPort <|.. PostgresAuditAdapter : cài đặt
    PostgresAuditAdapter --> NhatKyTruyCapORM : ghi thêm
    PostgresAuditAdapter ..> PiiMasker : che PII trước khi lưu
    AuditQuery --> NhatKyTruyCapORM : đọc phân trang
    IdentityUseCases ..> AuditPort : LOGIN / LOGOUT / UPDATE
```

**Ghi chú.**
- Module `audit` **không có `domain/entities.py`**: nghiệp vụ ở đây chỉ là "ghi thêm, không sửa, không xóa" và "che PII". Vì vậy phần lõi là cổng `AuditPort` (khai báo trong `shared/application/ports.py`) + hàm che dữ liệu trong `shared/domain/pii_masker.py`.
- `PostgresAuditAdapter.record` gọi `sanitize_audit_payload` trước khi ghi: CCCD bị che thành `********1234`, mật khẩu/token thành `[REDACTED]`.
- Đọc nhật ký dùng hàm `query_audit_logs` (lọc `hanh_dong`, `doi_tuong` kiểu `ILIKE`, sắp xếp mới nhất trước) — chỉ ADMIN gọi qua `GET /api/v1/admin/audit-logs`.
- Bảng `NHAT_KY_TRUY_CAP` dùng khóa chính `BIGINT` (không phải `INTEGER`) vì là bảng tăng nhanh nhất hệ thống; mọi module đều ghi vào đây qua cùng một cổng nên định dạng log thống nhất.

---

## 5. Module Reporting + Shared – báo cáo, nhắc nợ và kiểu dùng chung

```mermaid
classDiagram
    class PeriodSummary {
        <<dataclass frozen>>
        +int id
        +str ten_dot
        +str trang_thai
        +date han_nop
    }

    class ReminderLogEntry {
        <<dataclass>>
        +int id
        +int dot_thu_id
        +int ho_khau_id
        +str email_nhan
        +int tong_no_nhac
        +str trang_thai
        +datetime thoi_diem_gui
    }

    class BillingReportRow {
        <<dataclass>>
    }

    class ResidentReportRow {
        <<dataclass>>
    }

    class DebtorTarget {
        <<dataclass frozen>>
        +int ho_khau_id
        +str ma_ho_khau
        +str ma_can_ho
        +str ten_chu_ho
        +str email_lien_he
        +int tong_no_con_lai
    }

    class PlannedReminder {
        <<dataclass frozen>>
        +int ho_khau_id
        +str ma_ho_khau
        +str ma_can_ho
        +str ten_chu_ho
        +str email_nhan
        +int tong_no_nhac
        +str trang_thai
    }

    class ReminderPolicy {
        <<module outbox_policy>>
        +build_reminder_outbox_plan(dot_trang_thai, debtors, sent_today_count, daily_quota) tuple
        +render_reminder_email(ten_dot, han_nop, ma_can_ho, ma_ho_khau, ten_chu_ho, tong_no_nhac) tuple
    }

    class Money {
        <<dataclass frozen value object>>
        +int amount
        +from_decimal(value) Money
        +multiply(factor) Money
    }

    class DomainException {
        +str message
        +int status_code
    }

    class ValidationError {
        <<422>>
    }
    class UnauthorizedError {
        <<401>>
    }
    class ForbiddenError {
        <<403>>
    }
    class NotFoundError {
        <<404>>
    }
    class ConflictError {
        <<409>>
    }

    class UnitOfWorkPort {
        <<interface>>
        +commit() None
        +rollback() None
    }

    class SQLAlchemyUnitOfWork {
        +Session session
        +commit() None
        +rollback() None
    }

    class CccdCryptoPort {
        <<interface>>
        +encrypt(raw_cccd) tuple
        +decrypt(ciphertext) str
        +compute_hmac(raw_cccd) str
    }

    class SecretProviderPort {
        <<interface>>
        +get_secret(name) str
    }

    class ExportPort {
        <<interface>>
        +export_excel(title, headers, rows) bytes
        +export_pdf(title, headers, rows) bytes
    }

    ReminderPolicy ..> DebtorTarget
    ReminderPolicy ..> PlannedReminder
    PlannedReminder ..> ReminderLogEntry : cài đặt bởi outbox
    BillingReportRow ..> Money
    BillingReportRow ..> ExportPort
    ResidentReportRow ..> ExportPort
    DomainException <|-- ValidationError
    DomainException <|-- UnauthorizedError
    DomainException <|-- ForbiddenError
    DomainException <|-- NotFoundError
    DomainException <|-- ConflictError
    UnitOfWorkPort <|.. SQLAlchemyUnitOfWork
    ReminderPolicy ..> ConflictError : BR08 đợt đã khóa
```

**Ghi chú.**
- `build_reminder_outbox_plan` là hàm thuần hiện thực **BR08**: đợt `DA_KHOA` thì báo `ConflictError`; hộ không có nợ thì bỏ; hộ thiếu email thì ghi `KHONG_CO_EMAIL` (không gửi); số email gửi trong ngày bị chặn bởi `daily_quota`.
- `Money` là value object bất biến kiểu `int` VNĐ: cộng/trừ/nhân đều trả về `Money` mới, trừ quá số tiền thì ném `ValueError`; mọi module tiền tệ dùng chung lớp này.
- `DomainException` là gốc của 5 lỗi nghiệp vụ; router không cần bắt lỗi riêng lẻ — `main.py` có một handler chung đọc `status_code` để trả JSON `{"detail": ...}`.
- `UnitOfWorkPort` / `SQLAlchemyUnitOfWork` gói **một giao dịch ACID** (`with uow:` mở session, `commit`, `rollback`, tự đóng). Nhờ vậy dữ liệu và nhật ký kiểm toán luôn commit cùng nhau.
- `CccdCryptoPort` (cài đặt `AesHmacCccdCrypto`), `SecretProviderPort` (cài đặt `DockerSecretProvider`), `ExportPort` (cài đặt `OpenpyxlReportLabExporter`) cũng là các cổng dùng chung — mọi module mã hóa CCCD, đọc bí mật và xuất tệp qua đúng một đường.
