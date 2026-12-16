# ERD – Toàn hệ thống 19 bảng BlueMoon-FMS

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Nguồn: `backend/alembic/versions/0001_initial_19_tables.py` (19 bảng) và `0002_system_settings_table.py` (bảng cấu hình), đối chiếu với ORM `*/adapters/outbound/models.py`.
> ERD của phần Dân cư (4 bảng) đã có ở [erd-02-dan-cu.md](erd-02-dan-cu.md) — file này là bản toàn hệ thống, trong đó **mục 3 mô tả chi tiết cột các bảng thuộc phần Người 1**.

## 1. Sơ đồ ERD

```mermaid
erDiagram
    TAI_KHOAN ||--o{ PHIEN_DANG_NHAP : "có phiên"
    TAI_KHOAN ||--o{ NHAT_KY_TRUY_CAP : "sinh nhật ký"
    TAI_KHOAN ||--o{ LICH_SU_HO_KHAU : "người thực hiện"
    TAI_KHOAN ||--o{ PHIEU_THU : "người thu tiền"

    CAN_HO ||--o{ HO_KHAU : "có hộ khẩu"
    HO_KHAU ||--|{ NHAN_KHAU : "gồm nhân khẩu"
    HO_KHAU |o--|| NHAN_KHAU : "chu_ho_id"
    HO_KHAU ||--o{ LICH_SU_HO_KHAU : "ghi biến động"
    CAN_HO ||--o{ TAM_TRU_TAM_VANG : "đăng ký tạm trú"
    NHAN_KHAU |o--o{ TAM_TRU_TAM_VANG : "khách là nhân khẩu"
    HO_KHAU ||--o{ PHUONG_TIEN : "sở hữu xe"
    CAN_HO ||--o{ CHI_SO_DICH_VU : "chỉ số điện nước"

    KHOAN_THU ||--o{ BANG_GIA_BAC_THANG : "có bảng giá"
    KHOAN_THU ||--o{ DOT_THU_KHOAN_THU : "được chọn trong đợt"
    DOT_THU ||--o{ DOT_THU_KHOAN_THU : "gồm khoản thu"
    DOT_THU ||--o{ CONG_NO_HO_KHAU : "sinh công nợ"
    HO_KHAU ||--o{ CONG_NO_HO_KHAU : "nợ theo hộ"
    KHOAN_THU ||--o{ CONG_NO_HO_KHAU : "nợ theo khoản thu"
    DOT_THU ||--o{ PHIEU_THU : "thu trong đợt"
    HO_KHAU ||--o{ PHIEU_THU : "nộp theo hộ"
    PHIEU_THU ||--|{ CHI_TIET_PHIEU_THU : "phân bổ"
    CONG_NO_HO_KHAU |o--o{ CHI_TIET_PHIEU_THU : "được trả"
    KHOAN_THU ||--o{ CHI_TIET_PHIEU_THU : "phân bổ theo khoản"
    PHIEU_THU |o--o{ PHIEU_THU : "phieu_goc_id (hủy phiếu)"
    DOT_THU ||--o{ LICH_SU_NHAC_NO : "nhắc nợ đợt"
    HO_KHAU ||--o{ LICH_SU_NHAC_NO : "nhắc nợ hộ"

    TAI_KHOAN {
        uuid id PK
        varchar email UK
        varchar hashed_password
        varchar ho_ten
        varchar vai_tro
        boolean is_active
        smallint failed_attempts
        timestamptz locked_until
    }
    PHIEN_DANG_NHAP {
        uuid id PK
        uuid tai_khoan_id FK
        uuid jti UK
        timestamptz last_activity_at
        timestamptz expires_at
        timestamptz revoked_at
        inet ip_address
    }
    CASBIN_RULE {
        integer id PK
        varchar ptype
        varchar v0
        varchar v1
        varchar v2
        varchar v3
        varchar v4
        varchar v5
    }
    NHAT_KY_TRUY_CAP {
        bigint id PK
        uuid tai_khoan_id FK
        varchar hanh_dong
        varchar doi_tuong
        jsonb du_lieu_thay_doi
        inet dia_chi_ip
        timestamptz thoi_diem
    }
    CAU_HINH_HE_THONG {
        varchar key PK
        varchar value
        varchar description
        timestamptz updated_at
    }
    CAN_HO {
        integer id PK
        varchar ma_can_ho UK
        smallint tang
        numeric dien_tich_m2
        varchar trang_thai
    }
    HO_KHAU {
        integer id PK
        varchar ma_ho_khau UK
        integer can_ho_id FK
        integer chu_ho_id FK
        date ngay_lap
        varchar trang_thai
        varchar ghi_chu
    }
    NHAN_KHAU {
        integer id PK
        integer ho_khau_id FK
        varchar ho_ten
        date ngay_sinh
        varchar gioi_tinh
        text so_cccd_enc
        char so_cccd_hmac
        char so_cccd_last4
        varchar quan_he_chu_ho
        varchar email_lien_he
        varchar trang_thai
    }
    LICH_SU_HO_KHAU {
        integer id PK
        integer ho_khau_id FK
        varchar loai_bien_dong
        text noi_dung
        uuid nguoi_thuc_hien_id FK
        timestamptz thoi_diem
    }
    TAM_TRU_TAM_VANG {
        integer id PK
        integer nhan_khau_id FK
        integer can_ho_id FK
        varchar ho_ten_khach
        text so_cccd_khach_enc
        char so_cccd_khach_last4
        varchar loai
        date tu_ngay
        date den_ngay
        varchar ly_do
        varchar trang_thai
    }
    PHUONG_TIEN {
        integer id PK
        integer ho_khau_id FK
        varchar loai_xe
        varchar bien_so
        date ngay_bat_dau
        varchar trang_thai
    }
    CHI_SO_DICH_VU {
        integer id PK
        integer can_ho_id FK
        char ky_thang
        varchar loai_dich_vu
        integer chi_so_cu
        integer chi_so_moi
        varchar ghi_chu_goi
    }
    KHOAN_THU {
        integer id PK
        varchar ten_khoan_thu
        varchar loai
        varchar cach_tinh
        varchar loai_dich_vu
        numeric don_gia_mac_dinh
        varchar don_vi
        boolean is_active
    }
    BANG_GIA_BAC_THANG {
        integer id PK
        integer khoan_thu_id FK
        varchar doi_tuong
        integer bac_tu
        integer bac_den
        numeric don_gia
    }
    DOT_THU {
        integer id PK
        varchar ten_dot
        char ky_thang
        date ngay_bat_dau
        date han_nop
        varchar trang_thai
    }
    DOT_THU_KHOAN_THU {
        integer dot_thu_id PK
        integer khoan_thu_id PK
        numeric don_gia_ap_dung
        jsonb bang_gia_snapshot
    }
    CONG_NO_HO_KHAU {
        integer id PK
        integer dot_thu_id FK
        integer ho_khau_id FK
        integer khoan_thu_id FK
        numeric so_tien_phai_nop
        numeric so_tien_da_nop
        varchar trang_thai
    }
    PHIEU_THU {
        integer id PK
        varchar ma_phieu_thu UK
        integer dot_thu_id FK
        integer ho_khau_id FK
        numeric tong_tien_nop
        varchar hinh_thuc_nop
        timestamptz ngay_nop
        uuid nguoi_thu_id FK
        varchar trang_thai
        varchar ly_do_huy
        integer phieu_goc_id FK
        varchar idempotency_key UK
    }
    CHI_TIET_PHIEU_THU {
        integer id PK
        integer phieu_thu_id FK
        integer cong_no_id FK
        integer khoan_thu_id FK
        numeric so_tien_phan_bo
    }
    LICH_SU_NHAC_NO {
        integer id PK
        integer dot_thu_id FK
        integer ho_khau_id FK
        varchar email_nhan
        numeric tong_no_nhac
        varchar trang_thai
        timestamptz thoi_diem_gui
    }
```

*Ghi chú sơ đồ:* `CAU_HINH_HE_THONG` và `CASBIN_RULE` không có khóa ngoại nên đứng riêng. Quan hệ `PHIEU_THU |o--o{ PHIEU_THU` là tự tham chiếu qua `phieu_goc_id` (phiếu hủy trỏ về phiếu gốc). Bảng `alembic_version` do Alembic tự tạo, không tính trong 19 bảng nghiệp vụ.

## 2. Mô tả 19 bảng

| # | Bảng | Ý nghĩa | Cột chính |
|---|---|---|---|
| 1 | `TAI_KHOAN` | Tài khoản cán bộ nội bộ (ADMIN / TO_TRUONG / KE_TOAN) | `id`, `email` (UK), `hashed_password`, `ho_ten`, `vai_tro`, `is_active`, `failed_attempts`, `locked_until` |
| 2 | `CAN_HO` | Căn hộ của chung cư | `id`, `ma_can_ho` (UK), `tang`, `dien_tich_m2`, `trang_thai` |
| 3 | `HO_KHAU` | Hộ khẩu gắn với một căn hộ | `id`, `ma_ho_khau` (UK), `can_ho_id` (FK), `chu_ho_id` (FK, deferred), `ngay_lap`, `trang_thai`, `ghi_chu` |
| 4 | `LICH_SU_HO_KHAU` | Lịch sử biến động hộ (lập / tách / đổi chủ / đóng) | `id`, `ho_khau_id` (FK), `loai_bien_dong`, `noi_dung`, `nguoi_thuc_hien_id` (FK), `thoi_diem` |
| 5 | `NHAN_KHAU` | Nhân khẩu trong hộ | `id`, `ho_khau_id` (FK), `ho_ten`, `ngay_sinh`, `gioi_tinh`, `so_cccd_enc` / `so_cccd_hmac` / `so_cccd_last4`, `quan_he_chu_ho`, `email_lien_he`, `trang_thai` |
| 6 | `TAM_TRU_TAM_VANG` | Đăng ký tạm trú / tạm vắng (khách có thể không là nhân khẩu) | `id`, `nhan_khau_id` (FK, null được), `can_ho_id` (FK), `ho_ten_khach`, `so_cccd_khach_enc`, `so_cccd_khach_last4`, `loai`, `tu_ngay`, `den_ngay`, `ly_do`, `trang_thai` |
| 7 | `PHUONG_TIEN` | Xe đăng ký gửi theo hộ (cơ sở tính phí xe) | `id`, `ho_khau_id` (FK), `loai_xe`, `bien_so`, `ngay_bat_dau`, `trang_thai` |
| 8 | `CHI_SO_DICH_VU` | Chỉ số điện / nước / internet theo căn hộ và kỳ | `id`, `can_ho_id` (FK), `ky_thang`, `loai_dich_vu`, `chi_so_cu`, `chi_so_moi`, `ghi_chu_goi` |
| 9 | `KHOAN_THU` | Danh mục khoản thu và cách tính | `id`, `ten_khoan_thu`, `loai`, `cach_tinh`, `loai_dich_vu`, `don_gia_mac_dinh`, `don_vi`, `is_active` |
| 10 | `BANG_GIA_BAC_THANG` | Bảng giá bậc thang / theo đối tượng của một khoản thu | `id`, `khoan_thu_id` (FK), `doi_tuong`, `bac_tu`, `bac_den`, `don_gia` |
| 11 | `DOT_THU` | Đợt thu (kỳ thu phí) và hạn nộp | `id`, `ten_dot`, `ky_thang`, `ngay_bat_dau`, `han_nop`, `trang_thai` (`DANG_THU` / `DA_KHOA`) |
| 12 | `DOT_THU_KHOAN_THU` | Khoản thu được chọn trong đợt + **bản chốt giá** | PK (`dot_thu_id`, `khoan_thu_id`), `don_gia_ap_dung`, `bang_gia_snapshot` (JSONB) |
| 13 | `CONG_NO_HO_KHAU` | Công nợ của một hộ cho một khoản thu trong một đợt | `id`, `dot_thu_id` (FK), `ho_khau_id` (FK), `khoan_thu_id` (FK), `so_tien_phai_nop`, `so_tien_da_nop`, `trang_thai`; UNIQUE 3 cột |
| 14 | `PHIEU_THU` | Phiếu thu tiền của một hộ | `id`, `ma_phieu_thu` (UK), `dot_thu_id` (FK), `ho_khau_id` (FK), `tong_tien_nop`, `hinh_thuc_nop`, `ngay_nop`, `nguoi_thu_id` (FK), `trang_thai`, `ly_do_huy`, `phieu_goc_id` (FK tự thân), `idempotency_key` (UK) |
| 15 | `CHI_TIET_PHIEU_THU` | Phân bổ số tiền của phiếu cho từng công nợ / khoản thu | `id`, `phieu_thu_id` (FK), `cong_no_id` (FK, null được), `khoan_thu_id` (FK), `so_tien_phan_bo` |
| 16 | `LICH_SU_NHAC_NO` | Outbox nhắc nợ qua email (trạng thái gửi) | `id`, `dot_thu_id` (FK), `ho_khau_id` (FK), `email_nhan`, `tong_no_nhac`, `trang_thai`, `thoi_diem_gui` |
| 17 | `NHAT_KY_TRUY_CAP` | Nhật ký kiểm toán (append-only) | `id` (BIGINT), `tai_khoan_id` (FK), `hanh_dong`, `doi_tuong`, `du_lieu_thay_doi` (JSONB), `dia_chi_ip` (INET), `thoi_diem` |
| 18 | `PHIEN_DANG_NHAP` | Phiên đăng nhập đang mở (để thu hồi JWT) | `id`, `tai_khoan_id` (FK), `jti` (UK), `last_activity_at`, `expires_at`, `revoked_at`, `ip_address` |
| 19 | `CASBIN_RULE` | Rule phân quyền PyCasbin (vai trò → API + phương thức) | `id`, `ptype` (`p` / `g`), `v0`, `v1`, `v2`, `v3`, `v4`, `v5` |
| + | `CAU_HINH_HE_THONG` | Cấu hình hệ thống chỉnh được từ giao diện (thêm ở migration `0002`) | `key` (PK), `value`, `description`, `updated_at` |

## 3. Mô tả chi tiết cột – các bảng thuộc phần Người 1

### 3.1 `TAI_KHOAN` – Tài khoản cán bộ

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK, mặc định `uuid4()` ở tầng Python | Khóa chính dạng UUID, không lộ số thứ tự tài khoản |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Tên đăng nhập; luôn lưu **chữ thường** (`email.strip().lower()` trong `IdentityUseCases.login` / `create_user`) |
| `hashed_password` | VARCHAR(255) | NOT NULL | Mật khẩu băm **Argon2** (`Argon2PasswordHasher`), không bao giờ lưu mật khẩu rõ |
| `ho_ten` | VARCHAR(100) | NOT NULL | Họ tên hiển thị |
| `vai_tro` | VARCHAR(20) | NOT NULL + `CHECK ck_tai_khoan_vai_tro` (`ADMIN`, `TO_TRUONG`, `KE_TOAN`) | Vai trò; danh sách này trùng với `VALID_ROLES` trong `session_policy.py` |
| `is_active` | BOOLEAN | NOT NULL, mặc định `TRUE` | Khóa / mở khóa tài khoản (ADMIN bật tắt ở tab Tài khoản nội bộ) |
| `failed_attempts` | SMALLINT | NOT NULL, mặc định `0` | Đếm số lần đăng nhập sai liên tiếp; đạt 5 thì khóa tạm |
| `locked_until` | TIMESTAMPTZ | NULL được | Thời điểm hết khóa tạm (mặc định 15 phút — `check_login_lockout`) |

Ghi chú: đăng nhập thành công đặt lại `failed_attempts = 0` và `locked_until = NULL`.

### 3.2 `PHIEN_DANG_NHAP` – Phiên đăng nhập

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | UUID | PK | Khóa chính |
| `tai_khoan_id` | UUID | FK → `TAI_KHOAN.id`, ON DELETE RESTRICT | Chủ phiên |
| `jti` | UUID | UNIQUE, NOT NULL | Mã phiên nhúng trong JWT; mỗi request tra bảng này để biết phiên còn hiệu lực |
| `last_activity_at` | TIMESTAMPTZ | NOT NULL, mặc định `now()` | Lần hoạt động gần nhất; chỉ cập nhật lại nếu đã quá 120 giây (`should_touch_activity`) để giảm ghi CSDL |
| `expires_at` | TIMESTAMPTZ | NOT NULL | Hết hạn tuyệt đối = lúc đăng nhập + `SESSION_ABSOLUTE_HOURS` (mặc định 12 giờ) |
| `revoked_at` | TIMESTAMPTZ | NULL được | Thời điểm thu hồi: đăng xuất, đổi mật khẩu (thu hồi **toàn bộ** phiên), đổi vai trò hoặc khóa tài khoản |
| `ip_address` | INET | NULL được | IP lúc đăng nhập, lấy từ `X-Real-IP` / `X-Forwarded-For` / `request.client.host` |

Ba điều kiện `is_session_valid` dùng để xác thực: chưa bị thu hồi, chưa quá `expires_at`, và lần hoạt động cuối không quá `SESSION_IDLE_TIMEOUT_MINUTES` (mặc định 30 phút).

### 3.3 `CASBIN_RULE` – Rule phân quyền

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK, tự tăng | Khóa chính |
| `ptype` | VARCHAR(10) | NOT NULL | `p` = chính sách (vai trò, đường dẫn, phương thức); `g` = gán người dùng vào vai trò |
| `v0` | VARCHAR(255) | NULL được | Với `p`: vai trò (`ADMIN`/`TO_TRUONG`/`KE_TOAN`). Với `g`: **UUID người dùng** |
| `v1` | VARCHAR(255) | NULL được | Với `p`: `obj` = đường dẫn API (so khớp bằng `keyMatch2`, nên `/api/v1/admin/users/*` phủ mọi id). Với `g`: tên vai trò |
| `v2` | VARCHAR(255) | NULL được | Với `p`: `act` = phương thức HTTP (`GET`/`POST`/`PATCH`/`DELETE`) |
| `v3`–`v5` | VARCHAR(255) | NULL được | Dự phòng, dự án không dùng |

Nội dung mặc định do `backend/app/seed.py` nạp: `DEFAULT_CASBIN_POLICIES` (danh sách cặp vai trò – API – phương thức) và xóa các rule cũ trong `DEPRECATED_CASBIN_POLICIES`. Bảng không có khóa ngoại tới `TAI_KHOAN` vì đây là bảng của thư viện PyCasbin (giữ đúng lược đồ chuẩn của `casbin-sqlalchemy-adapter`).

### 3.4 `NHAT_KY_TRUY_CAP` – Nhật ký kiểm toán

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | BIGINT | PK, tự tăng | Bảng ghi nhiều nhất hệ thống nên dùng BIGINT |
| `tai_khoan_id` | UUID | FK → `TAI_KHOAN.id`, ON DELETE RESTRICT, NOT NULL | Người thực hiện hành động |
| `hanh_dong` | VARCHAR(20) | NOT NULL | `LOGIN`, `LOGOUT`, `CREATE`, `UPDATE` … (UI dịch nhãn qua `AUDIT_ACTION_LABELS`) |
| `doi_tuong` | VARCHAR(60) | NOT NULL | Đối tượng bị tác động, dạng `TÊN_BẢNG:ID`, ví dụ `TAI_KHOAN:<uuid>`, `CASBIN_RULE`, `CAU_HINH_HE_THONG` |
| `du_lieu_thay_doi` | JSONB | NULL được | Chi tiết thay đổi **đã che PII** (`sanitize_audit_payload`: CCCD → `********1234`, mật khẩu/token → `[REDACTED]`) |
| `dia_chi_ip` | INET | NULL được | IP của người thực hiện |
| `thoi_diem` | TIMESTAMPTZ | NOT NULL, mặc định `now()` | Thời điểm ghi |

Chỉ có API đọc (`GET /api/v1/admin/audit-logs`, lọc `hanh_dong`, `doi_tuong`, phân trang) — không có API sửa hoặc xóa, giữ tính append-only.

### 3.5 `CAU_HINH_HE_THONG` – Cấu hình hệ thống (migration `0002`)

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `key` | VARCHAR(80) | PK | Khóa cấu hình, phải thuộc `EDITABLE_SETTING_KEYS` trong `shared/adapters/persistence/system_settings.py` |
| `value` | VARCHAR(500) | NOT NULL | Giá trị dạng chuỗi; mỗi khóa có bộ kiểm tra riêng (số nguyên dương, email, đường dẫn, `true`/`false`) |
| `description` | VARCHAR(255) | NULL được | Mô tả tiếng Việt lấy từ `SETTING_DESCRIPTIONS`, hiển thị ở tab Cài đặt hệ thống |
| `updated_at` | TIMESTAMPTZ | NOT NULL, mặc định `now()`, tự cập nhật | Lần sửa gần nhất |

16 khóa đang dùng chia 4 nhóm: thông tin tòa nhà (`building_name`, `app_subtitle`, `management_board_name`), báo cáo – email (`report_filename_prefix`, `reminder_subject_prefix`, `smtp_host`, `smtp_port`, `smtp_from_email`, `smtp_daily_quota`), giám sát (`grafana_url`), gợi ý nhập liệu – mẫu Excel (`login_email_placeholder`, `sample_apartment_code`, `sample_period_hint`, `sample_fee_hint`, `sample_vehicle_hint`, `include_template_samples`). Giá trị mặc định lấy từ `Settings` (`.env`) nếu CSDL chưa có khóa.

### 3.6 `TAM_TRU_TAM_VANG` – Đăng ký tạm trú, tạm vắng (Người 5)

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK, tự tăng | Khóa chính |
| `nhan_khau_id` | INTEGER | FK → `NHAN_KHAU.id`, ON DELETE RESTRICT, NULL được | Liên kết nhân khẩu (bắt buộc với `TAM_VANG`; có khi `TAM_TRU` chọn tạo nhân khẩu dài hạn) |
| `can_ho_id` | INTEGER | FK → `CAN_HO.id`, ON DELETE RESTRICT, NOT NULL | Căn hộ liên quan tới hồ sơ tạm trú/vắng |
| `ho_ten_khach` | VARCHAR(100) | NOT NULL | Họ tên người tạm trú hoặc tên nhân khẩu tạm vắng |
| `so_cccd_khach_enc` | TEXT | NULL được | CCCD khách mã hóa AES-256-GCM (tiền tố `v1:`), chỉ `TO_TRUONG` giải mã |
| `so_cccd_khach_last4` | CHAR(4) | NULL được | 4 số cuối CCCD để hiển thị che dạng `********1234` |
| `loai` | VARCHAR(15) | NOT NULL + `CHECK ck_tttv_loai` (`TAM_TRU`, `TAM_VANG`) | Phân loại hồ sơ tạm trú / tạm vắng |
| `tu_ngay` | DATE | NOT NULL | Ngày bắt đầu |
| `den_ngay` | DATE | NOT NULL + `CHECK ck_tttv_ngay` (`den_ngay >= tu_ngay`) | Ngày kết thúc (hỗ trợ gia hạn khi còn `HIEU_LUC`) |
| `ly_do` | VARCHAR(255) | NULL được | Lý do tạm trú (thuê căn hộ, thăm thân...) hoặc tạm vắng |
| `trang_thai` | VARCHAR(15) | NOT NULL, mặc định `HIEU_LUC` + `CHECK ck_tttv_trang_thai` (`HIEU_LUC`, `HET_HAN`, `DA_HUY`) | Khi đóng hồ sơ `TAM_VANG`, nhân khẩu liên kết tự khôi phục `THUONG_TRU` |

### 3.7 `LICH_SU_NHAC_NO` – Hàng đợi Outbox gửi email nhắc nợ (Người 5)

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK, tự tăng | Khóa chính |
| `dot_thu_id` | INTEGER | FK → `DOT_THU.id`, ON DELETE RESTRICT, NOT NULL | Đợt thu kích hoạt gửi nhắc nợ |
| `ho_khau_id` | INTEGER | FK → `HO_KHAU.id`, ON DELETE RESTRICT, NOT NULL | Hộ khẩu còn công nợ `> 0` |
| `email_nhan` | VARCHAR(255) | NOT NULL | Email chủ hộ nhận nhắc nợ (hoặc `"N/A"` nếu chưa có email) |
| `tong_no_nhac` | NUMERIC(14,0) | NOT NULL | Tổng công nợ còn lại (VNĐ) tại thời điểm gửi nhắc |
| `trang_thai` | VARCHAR(20) | NOT NULL, mặc định `DANG_CHO` + `CHECK ck_nhac_no_trang_thai` (`DANG_CHO`, `THANH_CONG`, `LOI_GUI`, `KHONG_CO_EMAIL`) | Trạng thái Outbox: xếp chờ → gửi nền SMTP cập nhật `THANH_CONG` hoặc `LOI_GUI` |
| `thoi_diem_gui` | TIMESTAMPTZ | NOT NULL, mặc định `now()` | Thời điểm xếp hàng / gửi (dùng để đếm quota 24 giờ qua) |

## 4. Nhận xét thiết kế

1. **Toàn bộ khóa ngoại dùng `ON DELETE RESTRICT`** và không có API xóa dữ liệu nghiệp vụ: nhật ký kiểm toán và dữ liệu dân cư không bao giờ mất dấu.
2. **Ràng buộc nghiệp vụ đặt ở 2 lớp:** code báo lỗi dễ hiểu (409/422 kèm thông điệp tiếng Việt), CSDL chặn lần cuối bằng `CHECK` và **index duy nhất có điều kiện** (`uq_ho_khau_can_ho_hieu_luc`, `uq_nhan_khau_cccd_hmac_active`, `uq_phuong_tien_bien_so_active`).
3. **Không lưu dữ liệu nhạy cảm dạng rõ:** mật khẩu Argon2, CCCD tách 3 cột (AES-GCM + HMAC + 4 số cuối), nhật ký kiểm toán che PII trước khi ghi.
4. **Ảnh chụp giá** trong `DOT_THU_KHOAN_THU` (`don_gia_ap_dung`, `bang_gia_snapshot`) giúp sửa bảng giá về sau không làm sai công nợ và phiếu thu đã phát sinh.
5. **Idempotency:** `PHIEU_THU.idempotency_key` UNIQUE chống tạo trùng phiếu khi người dùng bấm hai lần hoặc mạng chập chờn.

## Chi tiết dữ liệu Thu phí – Người 3

Nguồn là migration `0001_initial_19_tables.py` và billing `adapters/outbound/models.py`. Tiền lưu theo VNĐ trong các cột `NUMERIC(14,0)`.

| Bảng | Cột chính | Ý nghĩa và ràng buộc |
| --- | --- | --- |
| `KHOAN_THU` | `id`, `ten_khoan_thu`, `loai`, `cach_tinh`, `loai_dich_vu`, `don_gia_mac_dinh`, `don_vi`, `is_active` | Danh mục khoản bắt buộc hoặc tự nguyện. Có thể ngưng sử dụng. |
| `BANG_GIA_BAC_THANG` | `id`, `khoan_thu_id`, `doi_tuong`, `bac_tu`, `bac_den`, `don_gia` | Bậc hoặc mức giá của khoản thu. `doi_tuong` có thể chỉ loại xe hoặc gói dịch vụ. |
| `DOT_THU` | `id`, `ten_dot`, `ky_thang`, `ngay_bat_dau`, `han_nop`, `trang_thai` | Thời gian và trạng thái đang thu hoặc đã khóa. |
| `DOT_THU_KHOAN_THU` | `dot_thu_id`, `khoan_thu_id`, `don_gia_ap_dung`, `bang_gia_snapshot` | Bảng nối nhiều-nhiều, khóa chính ghép giữ cấu hình giá theo đợt. |
| `CONG_NO_HO_KHAU` | `id`, `dot_thu_id`, `ho_khau_id`, `khoan_thu_id`, `so_tien_phai_nop`, `so_tien_da_nop`, `trang_thai` | Duy nhất theo đợt, hộ và khoản thu. Trạng thái phản ánh số đã nộp. |
| `PHIEU_THU` | `id`, `ma_phieu_thu`, `dot_thu_id`, `ho_khau_id`, `tong_tien_nop`, `hinh_thuc_nop`, `ngay_nop`, `nguoi_thu_id`, `trang_thai`, `ly_do_huy`, `phieu_goc_id`, `idempotency_key` | Một lần thu. Khóa idempotency duy nhất nếu được cung cấp. Hủy phiếu bằng đổi trạng thái. |
| `CHI_TIET_PHIEU_THU` | `id`, `phieu_thu_id`, `cong_no_id`, `khoan_thu_id`, `so_tien_phan_bo` | Dòng phân bổ của một phiếu. Dòng tự nguyện để `cong_no_id` trống. |


## Phương tiện và chỉ số dịch vụ (Người 4 – Khanh)

### `PHUONG_TIEN`

| Cột | Kiểu PostgreSQL | Ý nghĩa / ràng buộc |
|---|---|---|
| `id` | INTEGER | Khóa chính tự tăng |
| `ho_khau_id` | INTEGER | Bắt buộc, khóa ngoại đến `HO_KHAU.id`; xóa tham chiếu dùng RESTRICT |
| `loai_xe` | VARCHAR(20) | Bắt buộc, `XE_MAY`, `O_TO` hoặc `XE_DIEN` |
| `bien_so` | VARCHAR(20) | Bắt buộc, duy nhất trong các bản ghi `DANG_GUI` qua chỉ mục riêng phần |
| `ngay_bat_dau` | DATE | Bắt buộc, ngày bắt đầu gửi |
| `trang_thai` | VARCHAR(15) | Bắt buộc, `DANG_GUI` hoặc `DA_HUY`; mặc định ORM là `DANG_GUI` |

### `CHI_SO_DICH_VU`

| Cột | Kiểu PostgreSQL | Ý nghĩa / ràng buộc |
|---|---|---|
| `id` | INTEGER | Khóa chính tự tăng |
| `can_ho_id` | INTEGER | Bắt buộc, khóa ngoại đến `CAN_HO.id`; xóa tham chiếu dùng RESTRICT |
| `ky_thang` | CHAR(7) | Kỳ ghi nhận theo dạng `YYYY-MM`, bắt buộc |
| `loai_dich_vu` | VARCHAR(15) | Bắt buộc, `DIEN`, `NUOC` hoặc `INTERNET` |
| `chi_so_cu` | INTEGER | Bắt buộc, từ 0 trở lên, mặc định ORM là 0 |
| `chi_so_moi` | INTEGER | Bắt buộc, lớn hơn hoặc bằng chỉ số cũ |
| `ghi_chu_goi` | VARCHAR(100) | Có thể để trống; ghi tên gói Internet khi áp dụng |

Mỗi bộ ba `can_ho_id`, `ky_thang`, `loai_dich_vu` có tối đa một bản ghi. Nguồn: [ORM xe](../../backend/app/modules/residence/adapters/outbound/models.py), [ORM chỉ số](../../backend/app/modules/billing/adapters/outbound/models.py).
