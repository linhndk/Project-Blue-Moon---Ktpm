# Ghi chú đọc hiểu – Phần 1: Nền tảng, Đăng nhập & Phân quyền

> Người thực hiện: **Lưu (Người 1)** · Nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`)
> Phạm vi: 55 file – repo/hạ tầng khởi tạo, cấu hình backend, 19 bảng Alembic, `backend/app/shared/`, `backend/app/config/`, `bootstrap.py`/`main.py`/`seed.py`, module `identity` & `audit`, trang Đăng nhập + Quản trị, tài liệu D05.

---

## 1. Khởi tạo repo và quy ước dự án

**Dự án làm gì?** BlueMoon-FMS là web nội bộ cho Ban Quản trị chung cư BlueMoon: căn hộ – hộ khẩu – nhân khẩu – tạm trú/tạm vắng, khoản thu/đợt thu/phiếu thu, nhắc nợ email, báo cáo và nhật ký kiểm toán. Kiến trúc **Modular Hexagonal Monolith**, backend FastAPI + PostgreSQL 16, frontend React 18 + Ant Design 5, 8 container (`nginx`, `api`, `db`, `promtail`, `loki`, `prometheus`, `postgres_exporter`, `grafana`).

**3 vai trò người dùng** (cũng là CHECK constraint của `TAI_KHOAN.vai_tro`):

| Vai trò | Là ai | Được làm gì |
|---|---|---|
| `ADMIN` | Ban Quản trị | Tài khoản, chính sách Casbin, nhật ký truy cập, cài đặt hệ thống (`/quan-tri`) |
| `TO_TRUONG` | Tổ trưởng dân phố | Căn hộ, hộ khẩu, nhân khẩu, tạm trú/tạm vắng; **duy nhất** xem đủ 12 số CCCD |
| `KE_TOAN` | Kế toán / Thủ quỹ | Khoản thu, đợt thu, thu tiền, in/hủy phiếu thu, báo cáo; xem hộ khẩu nhưng CCCD bị che |

**Các file của commit khởi tạo:** `README.md` (giới thiệu, bảng công nghệ, cây thư mục, cách chạy 8 container, địa chỉ truy cập, CI/CD, backup/restore, checklist production); `AGENT.md` (91 dòng – sổ tay quy tắc bắt buộc); `.env.example` (chỉ cấu hình **không nhạy cảm**: `APP_ENV`, tên tòa nhà, `POSTGRES_*` không mật khẩu, `SESSION_IDLE_TIMEOUT_MINUTES=30`, `SESSION_ABSOLUTE_HOURS=12`, `LOGIN_MAX_FAILED_ATTEMPTS=5`, `LOGIN_LOCKOUT_MINUTES=15`; ghi rõ khóa/mật khẩu nằm ở Docker Secrets); `.gitignore` (chặn `.env`, `/secrets/`, `*.key`, `*.pem`, `*.dump`, `*.xlsx` trừ `templates/`, `node_modules/`); `.dockerignore` (loại `.git/`, `docs/`, `secrets/`, `*.docx`, `*.xlsx` khỏi build context); `LICENSE` (MIT, 2026 oneshot1080).

**`.pre-commit-config.yaml`** – 3 hook cục bộ: `ruff check app tests scripts`; `python scripts/check_architecture.py` (chặn vi phạm ranh giới Hexagonal); `tsc --noEmit && npm run lint`.

**AGENT.md đặt ra quy tắc gì?** (1) `domain/` là Python thuần, cấm import `fastapi`, `sqlalchemy`, `pydantic`, `casbin`, `smtplib`, `openpyxl`; (2) liên module chỉ qua Ports nối tại `bootstrap.py`, cấm truy vấn chéo ORM; (3) chống over-engineering: không Redis/Celery/RabbitMQ/Vault/Alertmanager; (4) 19 bảng, FK `ON DELETE RESTRICT`, tiền `NUMERIC(14,0)`, thời gian `TIMESTAMPTZ`; (5) bảo mật: Argon2, khóa 15 phút sau 5 lần sai, idle 30 phút, AES-256-GCM + HMAC cho CCCD, secret chỉ đọc từ `/run/secrets/*`; (6) commit message **tiếng Anh** theo Conventional Commits kèm mã story, cấm push trực tiếp `main`/`develop`, cấm commit `.env`/`secrets/`; (7) DoD: mỗi story ≤ 5 SP, CI phải qua `ruff`, `pytest` (coverage domain ≥ 70%), `tsc -b && vite build`.

---

## 2. Cấu hình backend và Docker của API

**`backend/pyproject.toml`** – Python ≥ 3.12, quản lý phụ thuộc bằng `uv`:

| Thư viện | Dùng để làm gì trong dự án |
|---|---|
| `fastapi` | Khung web: khai báo route, `Depends`, sinh OpenAPI; `main.py` tạo `app` |
| `uvicorn[standard]` | ASGI server chạy app (Dockerfile dùng `--workers 2`) |
| `sqlalchemy` 2 | ORM, `Session`/`sessionmaker`, `DeclarativeBase` (`shared/adapters/persistence/database.py`) |
| `psycopg[binary]` | Driver PostgreSQL 3 (URL `postgresql+psycopg://`) |
| `alembic` | Công cụ migration quản lý phiên bản schema |
| `pydantic-settings` | Đọc `.env` vào lớp `Settings` (`config/settings.py`) |
| `casbin` + `casbin-sqlalchemy-adapter` | Phân quyền RBAC, policy lưu trong bảng `CASBIN_RULE` (không dùng `policy.csv`) |
| `cryptography` | `AESGCM` để mã hóa CCCD |
| `argon2-cffi` | Băm mật khẩu Argon2 (`Argon2PasswordHasher`) |
| `pyjwt` | Tạo/giải mã JWT HS256 (`PyJwtTokenService`) |
| `prometheus-client` | Đếm request, đo độ trễ, phơi `/metrics` |
| `openpyxl`, `reportlab` | Đọc/ghi Excel, xuất PDF báo cáo |
| `aiosmtplib`, `python-multipart` | Gửi email nhắc nợ bất đồng bộ, nhận file upload |
| dev: `pytest`, `pytest-cov`, `ruff`, `httpx` | Test, coverage, lint, client gọi API trong test |

Cấu hình ruff: `target-version = "py312"`, `line-length = 100`, `select = ["E","F","I","UP","B","TID252"]`, **cấm import tương đối** (`ban-relative-imports = "all"`).

**`Dockerfile`** – 2 stage: `builder` cài `uv` 0.13.9, chạy `uv sync --frozen --no-dev --no-install-project`, xoá `__pycache__`/`tests` khỏi `.venv`; `runtime` trên `python:3.12-slim`, tạo user `appuser` uid/gid `10001`, copy `.venv` + `alembic.ini` + `alembic/` + `app/`, `USER 10001:10001`, `EXPOSE 8000`, CMD `alembic upgrade head && python -m app.seed && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2`. **`backend/.dockerignore`** loại `.git/`, `.venv/`, `__pycache__/`, `tests/`, `Dockerfile`, `.env*`, `*.log` khỏi build context.

**`alembic.ini`**: `script_location = alembic`, `prepend_sys_path = .`, log WARN cho SQLAlchemy. **`alembic/env.py`**: lấy URL DB từ `Settings().build_database_url(secrets.get_secret("db_password"))`, gán `target_metadata = Base.metadata`, import đủ model ORM của 5 module để autogenerate nhận đúng 19 bảng; hỗ trợ cả chế độ offline (`literal_binds`) và online (`engine_from_config`, `poolclass=NullPool`).

---

## 3. Migration tạo 19 bảng

**Migration là gì?** Là một file Python `alembic/versions/*.py` mô tả **một bước thay đổi schema**, có `revision` (mã bước) và `down_revision` (bước trước) tạo thành chuỗi phiên bản; `upgrade()` áp dụng thay đổi, `downgrade()` hoàn tác. Nhờ vậy mọi môi trường (máy dev, VPS, CI) dựng được schema giống nhau chỉ bằng `alembic upgrade head` – container `api` tự chạy lệnh này khi khởi động.

**`0001_initial_19_tables.py`** (`revision = "0001_initial_19_tables"`, `down_revision = None`, 338 dòng) tạo 19 bảng theo đúng thứ tự phụ thuộc:

| # | Bảng | Ý nghĩa (1 dòng) |
|---|---|---|
| 1 | `TAI_KHOAN` | Tài khoản cán bộ: UUID PK, `email` UNIQUE, `hashed_password` (Argon2), `vai_tro` ∈ {ADMIN, TO_TRUONG, KE_TOAN}, `failed_attempts`, `locked_until` |
| 2 | `CAN_HO` | Căn hộ: `ma_can_ho` UNIQUE, `tang` > 0, `dien_tich_m2` > 0, `trang_thai` ∈ {DANG_O, TRONG} |
| 3 | `HO_KHAU` | Hộ khẩu của một căn hộ: `ma_ho_khau`, `can_ho_id`, `chu_ho_id` (thêm FK sau), `ngay_lap`, `HIEU_LUC`/`DA_DONG` + **partial unique index** `uq_ho_khau_can_ho_hieu_luc` (BR01) |
| 4 | `LICH_SU_HO_KHAU` | Lịch sử biến động hộ: `LAP_MOI`, `TACH_HO`, `DOI_CHU_HO`, `DONG_HO` + người thực hiện + thời điểm |
| 5 | `NHAN_KHAU` | Nhân khẩu; CCCD tách 3 cột `so_cccd_enc` / `so_cccd_hmac` (CHAR 64, partial UNIQUE) / `so_cccd_last4` (index); 5 trạng thái cư trú |
| 6 | `TAM_TRU_TAM_VANG` | Đăng ký tạm trú/tạm vắng: `loai`, `tu_ngay`, `den_ngay`, `HIEU_LUC`/`HET_HAN`/`DA_HUY`, CCCD khách mã hóa |
| 7 | `PHUONG_TIEN` | Xe gửi: `loai_xe` ∈ {XE_MAY, O_TO, XE_DIEN}, `bien_so` UNIQUE khi `DANG_GUI` |
| 8 | `CHI_SO_DICH_VU` | Chỉ số điện/nước/internet theo kỳ: UNIQUE (căn hộ, kỳ tháng, loại dịch vụ), `chi_so_moi >= chi_so_cu` |
| 9 | `KHOAN_THU` | Danh mục khoản thu: `loai` (BAT_BUOC/TU_NGUYEN), `cach_tinh` (THEO_M2/THEO_XE/THEO_CHI_SO/CO_DINH/TU_NGUYEN), đơn giá mặc định |
| 10 | `BANG_GIA_BAC_THANG` | Bảng giá bậc thang: `khoan_thu_id`, `doi_tuong`, `bac_tu`, `bac_den`, `don_gia` |
| 11 | `DOT_THU` | Đợt thu: `ky_thang`, `han_nop >= ngay_bat_dau`, `DANG_THU`/`DA_KHOA` (khóa sổ kỳ kế toán) |
| 12 | `DOT_THU_KHOAN_THU` | Bảng nối đợt thu – khoản thu, snapshot `don_gia_ap_dung` + `bang_gia_snapshot` (JSONB) tại lúc tạo đợt (BR07) |
| 13 | `CONG_NO_HO_KHAU` | Công nợ từng hộ: UNIQUE (đợt, hộ, khoản), `so_tien_phai_nop`/`so_tien_da_nop`, `CHUA_NOP`/`NOP_MOT_PHAN`/`DA_DU` |
| 14 | `PHIEU_THU` | Phiếu thu: `ma_phieu_thu` UNIQUE, `tong_tien_nop > 0`, `idempotency_key` UNIQUE NULL (chống bấm đúp), `HIEU_LUC`/`DA_HUY` (bắt buộc `ly_do_huy`) |
| 15 | `CHI_TIET_PHIEU_THU` | Phân bổ tiền của phiếu cho từng công nợ / khoản thu (`cong_no_id` NULL cho khoản tự nguyện) |
| 16 | `LICH_SU_NHAC_NO` | Outbox email nhắc nợ: `email_nhan`, `tong_no_nhac`, `DANG_CHO`/`THANH_CONG`/`LOI_GUI`/`KHONG_CO_EMAIL` |
| 17 | `NHAT_KY_TRUY_CAP` | Nhật ký truy cập append-only: BIGSERIAL, `hanh_dong`, `doi_tuong`, `du_lieu_thay_doi` JSONB, `dia_chi_ip` INET, `thoi_diem` |
| 18 | `PHIEN_DANG_NHAP` | Phiên đăng nhập: `jti` UNIQUE, `last_activity_at`, `expires_at`, `revoked_at`, `ip_address` – cơ sở cho idle timeout 30 phút và thu hồi tức thì |
| 19 | `CASBIN_RULE` | Bảng chuẩn `casbin-sqlalchemy-adapter`: `ptype`, `v0..v5` chứa policy `p` và gán vai trò `g(user_id, role)` |

Điểm đáng chú ý: mọi FK dùng `ON DELETE RESTRICT`; `fk_ho_khau_chu_ho` (HO_KHAU → NHAN_KHAU) được tạo **sau** bảng `NHAN_KHAU` với `deferrable=True, initially="DEFERRED"` vì hộ và chủ hộ sinh ra cùng một transaction. `downgrade()` drop theo thứ tự ngược lại.

**`0002_system_settings_table.py`** (`down_revision = "0001_initial_19_tables"`) thêm bảng thứ 20 `CAU_HINH_HE_THONG` (`key` PK, `value`, `description`, `updated_at`) để ADMIN sửa cấu hình vận hành/thương hiệu/SMTP ngay trên web thay vì sửa `.env`.

---

## 4. Lớp dùng chung – domain thuần

| File | Nội dung |
|---|---|
| `exceptions.py` | `DomainException(message, status_code=400)` là gốc; 5 lớp con mang sẵn mã HTTP: `ValidationError` 422, `UnauthorizedError` 401, `ForbiddenError` 403, `NotFoundError` 404, `ConflictError` 409. Nhờ vậy `domain/` không cần biết FastAPI mà `main.py` vẫn ánh xạ được sang JSON `{"detail": ...}` |
| `money.py` | Value object `Money(amount: int)` bất biến (`frozen=True, order=True`), có `from_decimal()` làm tròn `ROUND_HALF_UP`, `__add__`, `__sub__` (trừ ra âm thì báo lỗi), `multiply()` |
| `pii_masker.py` | `mask_cccd()`, `mask_cccd_from_last4()`, `scrub_pii_text()`, `sanitize_audit_payload()` |
| `upload_rules.py` | Quy tắc kiểm tra tệp Excel: `MAX_XLSX_UPLOAD_BYTES` 10 MiB, `MAX_XLSX_UNCOMPRESSED_BYTES` 50 MiB, `MAX_XLSX_ROWS` 20 000, `FORMULA_PREFIXES` = `= + - @ \t \r`; hàm `validate_xlsx_upload_metadata()`, `validate_xlsx_upload_bytes()` (kiểm tra magic bytes `PK`), `assert_no_formula_cell()` (chặn công thức và CWE-1236) |

**Vì sao tiền lưu số nguyên?** VNĐ không có phần lẻ, nếu dùng `float`/`double` thì sai số nhị phân (0.1 + 0.2 ≠ 0.3) sẽ làm lệch tiền khi cộng dồn nhiều phiếu. Vì vậy: cột CSDL là `NUMERIC(14,0)`, value object `Money` chỉ nhận `int` (chặn cả `bool` và số âm), mọi phép nhân tỉ lệ đều đi qua `from_decimal()` với `ROUND_HALF_UP` → sai lệch luôn bằng 0 VNĐ.

**CCCD được che như thế nào?** Nguyên tắc *fail-safe*: mặc định che, chỉ mở khi có lý do. `mask_cccd("001080012345")` → `********2345` (giữ 4 số cuối, các ký tự khác thay bằng `*`; chuỗi ≤ 4 ký tự thì che hết). `mask_cccd_from_last4(last4)` dựng lại `********1234` **từ cột `so_cccd_last4` mà không cần giải mã**. Bên cạnh đó `scrub_pii_text()` dùng regex thay mọi cụm 12 chữ số thành `[REDACTED_CCCD]` và mọi JWT `Bearer ...` thành `[REDACTED_JWT]`, còn `sanitize_audit_payload()` đệ quy mọi dict/list trước khi ghi JSONB: khóa chứa `so_cccd`, `password`, `token`, `jwt` bị thay bằng giá trị đã che hoặc `[REDACTED]`.

---

## 5. Kết nối CSDL và Unit of Work

| File | Nội dung |
|---|---|
| `adapters/persistence/database.py` | `class Base(DeclarativeBase)` dùng chung cho mọi module; `create_db_engine(url)` – SQLite thì `check_same_thread=False`, PostgreSQL thì `pool_pre_ping=True, pool_size=10, max_overflow=10`; `create_db_session_factory()` trả `sessionmaker(autoflush=False, autocommit=False, expire_on_commit=False)` |
| `adapters/persistence/uow.py` | `SQLAlchemyUnitOfWork(UnitOfWorkPort)` giữ **một** `Session` cho mỗi khối `with uow:`; `__enter__` mở session, `__exit__` rollback nếu có exception rồi luôn `close()`; `commit()` / `rollback()`; `active_session` báo lỗi nếu chưa mở |
| `adapters/persistence/system_settings.py` | ORM `SystemSettingORM` (bảng `CAU_HINH_HE_THONG`) + `SETTING_DESCRIPTIONS` (16 khóa), `PUBLIC_SETTING_KEYS` (8 khóa công khai), `seed_default_system_settings()`, `get_effective_settings()` (mặc định từ `.env` bị ghi đè bởi DB), `update_system_settings()` có kiểm tra hợp lệ theo từng khóa |
| `application/ports.py` | 6 interface: `UnitOfWorkPort`, `SecretProviderPort`, `CccdCryptoPort` (`encrypt` → `(ciphertext_v1, hmac_hex_64, last4)`, `decrypt`, `compute_hmac`), `AuditPort.record()`, `MailPort.send_email()`, `ExportPort` (`export_excel`, `export_pdf`) |

**Unit of Work là gì?** Là một đối tượng gói **ranh giới transaction**: use case gọi nhiều repository khác nhau nhưng tất cả dùng chung `uow.active_session`, và chỉ khi use case gọi `uow.commit()` dữ liệu mới thực sự ghi xuống; nếu có exception, `__exit__` tự `rollback()`.

**Tránh được lỗi gì?** (1) *Ghi dở dang*: ví dụ lập hộ khẩu phải tạo `HO_KHAU` + `NHAN_KHAU` chủ hộ + đổi `CAN_HO` + ghi `NHAT_KY_TRUY_CAP` – nếu bước cuối lỗi thì cả 4 thay đổi bị huỷ, không còn hộ khẩu "mồ côi". (2) *Nhật ký không khớp nghiệp vụ*: audit được ghi trong **cùng** transaction nên hoặc cùng thành công, hoặc cùng biến mất. (3) *Rò rỉ kết nối*: mỗi khối `with` đóng session, không giữ connection sau khi commit. (4) *Code phụ thuộc CSDL*: use case chỉ thấy `UnitOfWorkPort`, nên test thay được bằng UoW giả.

---

## 6. Secrets, mã hóa CCCD, log JSON, chặn tệp Excel

**Secrets là gì, vì sao không để mật khẩu trong code?** *Secret* là thông tin mà nếu lộ sẽ phá hệ thống: mật khẩu PostgreSQL, `jwt_secret`, khóa mã hóa CCCD, mật khẩu SMTP. Nếu viết trong code hoặc `.env` thì chúng nằm trong git (ai clone cũng đọc được), lộ qua `docker inspect`/`environment:`, và không xoay được khi cần. Repo dùng **Docker Secrets**: `DockerSecretProvider` (cài `SecretProviderPort`) đọc tệp `/run/secrets/<name>` (mount read-only từ `/etc/bluemoon/secrets` quyền 0400), cache trong RAM, chỉ cho phép fallback biến `BLUEMOON_TEST_<NAME>` khi test, thiếu thì ném `RuntimeError` hướng dẫn chạy `scripts/init_dev_secrets.sh`. `config/settings.py` vì thế **không có** trường mật khẩu nào – `build_database_url(db_password)` nhận mật khẩu từ provider. (`secrets/__init__.py` là tệp rỗng chỉ để đánh dấu package.)

**AES-GCM mã hóa CCCD thế nào?** `AesHmacCccdCrypto` nhận 2 khóa base64, giải mã và bắt buộc đúng 32 byte (`enc_key`, `hmac_key`). `encrypt(raw_cccd)`:
1. chuẩn hóa + kiểm tra regex `^\d{12}$` (sai → `ValidationError`);
2. sinh `nonce` ngẫu nhiên 12 byte (`os.urandom(12)`);
3. `AESGCM.encrypt(nonce, cccd, None)` → ciphertext kèm tag 16 byte;
4. ghép `nonce + ct`, base64-urlsafe, thêm tiền tố phiên bản khóa → `v1:<base64>`;
5. tính `HMAC-SHA256(hmac_key, cccd)` dạng hex 64 ký tự (blind index để kiểm tra trùng mà không giải mã) và lấy `last4`.
`decrypt()` tách `version:payload`, từ chối phiên bản lạ, cắt 12 byte nonce rồi giải mã – GCM tự phát hiện nếu dữ liệu bị sửa.

**`logging/loki_json.py`**: `PiiScrubbingJsonFormatter` in mỗi dòng log thành JSON `{timestamp, level, logger, message, request_id, user_id, action, status_code, latency_ms}`; `message` và traceback đều đi qua `scrub_pii_text()` nên không lọt CCCD/JWT; `configure_json_logging()` thay handler gốc bằng stdout để Promtail → Loki thu được.

**`files/excel_guard.py`**: `read_validated_xlsx()` đọc tối đa 10 MiB + kiểm tra đuôi/magic bytes; `_assert_safe_xlsx_archive()` chặn **zip bomb** (tổng giải nén ≤ 50 MiB) và khai báo `<!ENTITY`/`<!DOCTYPE` (XXE); `open_safe_excel_sheet()` mở `read_only=True, data_only=False`, kiểm tra dòng tiêu đề có đủ cột bắt buộc, ≤ 20 000 dòng và từ chối ô chứa công thức.

---

## 7. Khởi tạo ứng dụng và tài khoản admin đầu tiên

**Thứ tự khởi động** (CMD của container `api` + import `main.py`):

| Bước | Việc xảy ra | Ở đâu |
|---|---|---|
| 1 | `alembic upgrade head` – dựng/cập nhật schema tới bản mới nhất (0001 → 0002) | `Dockerfile` CMD |
| 2 | `python -m app.seed` – tạo admin đầu tiên, nạp policy Casbin, nạp cấu hình mặc định | `seed.py` |
| 3 | `uvicorn app.main:app --workers 2` – import `main.py`: gọi `configure_json_logging()`, đọc `Settings()`, tạo `FastAPI(...)` (**tắt** `/api/docs`, `/api/redoc`, `/api/openapi.json` và rút gọn lỗi 422 khi `APP_ENV=production`) | `main.py` |
| 4 | Gắn middleware `observability_middleware` (X-Request-ID, đếm Prometheus, log JSON), 3 exception handler (`DomainException` → JSON `{"detail"}`, `RequestValidationError` → 422, `DataError`/`OverflowError` → 422), `include_router` cho 5 module, route `GET /api/v1/health` và `GET /metrics` | `main.py` |
| 5 | **Lười (lazy)**: lần request đầu tiên, `get_container()` mới gọi `build_container()` – đọc secret `db_password`, `cccd_enc_key`, `cccd_hmac_key`, `jwt_secret`, tạo engine, session factory, `AesHmacCccdCrypto`, `PyJwtTokenService`, `CasbinPolicyEngine` và lưu vào `app.state.container` | `bootstrap.py` + `dependencies.py` |

`bootstrap.py` là **Composition Root**: `AppContainer` có các hàm `build_identity_use_cases()`, `build_residence_use_cases()`, `build_billing_use_cases()`, `build_reporting_use_cases()`, `build_email_sender()`, `update_system_settings_with_audit()`, `run_outbox_jobs()` – mỗi lần gọi tạo `SQLAlchemyUnitOfWork` mới và tiêm repository/adapter vào use case. `config/settings.py` chỉ chứa cấu hình không nhạy cảm (`session_idle_timeout_minutes=30`, `session_absolute_hours=12`, `login_max_failed_attempts=5`, `login_lockout_minutes=15`, đường dẫn `casbin_model_path`). `config/casbin_model.conf` khai báo mô hình RBAC (xem mục 9).

**Tài khoản admin đầu tiên được tạo ra sao?** `seed_session()` tìm `TAI_KHOAN` theo `INITIAL_ADMIN_EMAIL` (mặc định `admin@bluemoon-fms.local`); nếu chưa có thì lấy mật khẩu theo thứ tự `INITIAL_ADMIN_PASSWORD` → secret `/run/secrets/initial_admin_password` → bắt buộc phải có nếu `APP_ENV=production` (dev dùng mặc định `BlueMoon@Admin2026!`), băm bằng Argon2, tạo user `vai_tro="ADMIN"`, `ho_ten="Quản trị viên Hệ thống"` và thêm dòng `g(user_id, ADMIN)` vào `CASBIN_RULE`. Sau đó seed xoá các policy cũ trong `DEPRECATED_CASBIN_POLICIES`, thêm những policy còn thiếu trong `DEFAULT_CASBIN_POLICIES`, gọi `seed_default_system_settings()` rồi `commit()` một lần.

---

## 8. Module identity – domain và use case

**`domain/entities.py`**: 2 dataclass thuần – `UserAccount(id, email, hashed_password, ho_ten, vai_tro, is_active, failed_attempts, locked_until)` và `AuthSession(id, tai_khoan_id, jti, last_activity_at, expires_at, revoked_at, ip_address)`. Không có FastAPI/SQLAlchemy nên test được ngay bằng Python thường.

**`domain/session_policy.py`** – 4 hàm quy tắc: `is_session_valid()` (từ chối nếu `revoked_at` khác NULL, nếu `now >= expires_at`, hoặc nếu `now - last_activity_at > idle_timeout`), `should_touch_activity()` (chỉ cập nhật `last_activity_at` khi lệch ≥ 120 giây, tránh ghi DB mỗi request), `check_login_lockout()` (còn hạn khóa → `ForbiddenError`), `validate_password_strength()` (≥ 8 ký tự, có chữ hoa + chữ thường + chữ số). `VALID_ROLES = {ADMIN, TO_TRUONG, KE_TOAN}`.

**`application/ports.py`**: `PasswordHasherPort`, `TokenServicePort` (`create_access_token`, `decode_access_token` → `(user_id, jti)`), `PolicyEnginePort` (`enforce`, `sync_user_role`, `list_policies`, `add_policy`, `remove_policy`), `UserRepositoryPort`, `SessionRepositoryPort`.

**`application/use_cases.py`** – `IdentityUseCases` với 10 nghiệp vụ: `authenticate_token`, `login`, `logout`, `change_password`, `list_users`, `create_user`, `update_user`, `list_policies`, `add_policy`, `remove_policy`. Cấu hình qua `IdentityPolicyConfig(max_failed_attempts=5, lockout_minutes=15, session_hours=12, idle_timeout_minutes=15)`; giá trị thực tế do `bootstrap.py` truyền từ `Settings` nên là **5 lần / 15 phút / 12 giờ / 30 phút**.

**Khi nào tài khoản bị khóa?**

| Tình huống | Kết quả |
|---|---|
| Sai mật khẩu `failed_attempts` chưa đủ 5 | `failed_attempts += 1`, trả 401 "Email hoặc mật khẩu không đúng." |
| Sai đủ **5 lần** liên tiếp | `locked_until = now + 15 phút`; các lần sau trả **403** "Tài khoản tạm khóa 15 phút do đăng nhập sai quá 5 lần." |
| `is_active = False` (ADMIN tắt công tắc) | 403 "Tài khoản đã bị khóa…", đồng thời thu hồi toàn bộ phiên |
| Đăng nhập đúng | `failed_attempts = 0`, `locked_until = None` (mở khóa); ADMIN bật `is_active` cũng reset 2 cột này |

**Phiên đăng nhập hết hạn sau bao lâu?** Hai mốc: **idle timeout 30 phút** – không thao tác quá 30 phút kể từ `last_activity_at` là hết; **thời hạn tuyệt đối 12 giờ** (`expires_at = now + 12h`, cũng là `exp` của JWT). Phiên bị thu hồi ngay (`revoked_at`) khi đăng xuất, đổi mật khẩu, bị khóa tài khoản hoặc bị đổi vai trò – vì vậy cùng một JWT có thể bị từ chối trước khi hết `exp`.

---

## 9. API đăng nhập, quản trị và phân quyền Casbin

**`adapters/inbound/dependencies.py`**: `get_container()` (lấy/tạo `app.state.container`), `get_uow()`, `get_client_ip()` (ưu tiên `X-Real-IP` do Nginx đặt, rồi `X-Forwarded-For` phải nhất, cuối cùng `request.client.host`; phải parse được bằng `ipaddress`), `get_current_user()` (đọc Bearer token → `authenticate_token` → `AuthenticatedUser(id, email, ho_ten, vai_tro, jti)`), `require_permission()` (gọi Casbin).

**`adapters/inbound/router.py`** – `APIRouter(prefix="/api/v1", tags=["Xác thực & Quản trị"])`, 13 endpoint:

| # | Phương thức | Đường dẫn | Chức năng | Bảo vệ |
|---|---|---|---|---|
| 1 | POST | `/auth/jwt/login` | Đăng nhập email/mật khẩu, tạo phiên, cấp JWT (UC01) | công khai |
| 2 | POST | `/auth/logout` | Thu hồi tức thì phiên hiện tại, 204 (UC02) | đăng nhập |
| 3 | POST | `/auth/change-password` | Đổi mật khẩu, thu hồi mọi phiên đang mở, 204 (UC02) | đăng nhập |
| 4 | GET | `/auth/me` | Thông tin + vai trò người đang đăng nhập | đăng nhập |
| 5 | GET | `/admin/users` | Danh sách tài khoản (UC03) | Casbin |
| 6 | POST | `/admin/users` | Tạo tài khoản, gán vai trò vào `CASBIN_RULE`, 201 | Casbin |
| 7 | PATCH | `/admin/users/{user_id}` | Sửa họ tên / đổi vai trò / khóa-mở khóa | Casbin |
| 8 | GET | `/admin/casbin-policies` | Liệt kê rule `(sub, obj, act)` | Casbin |
| 9 | POST | `/admin/casbin-policies` | Thêm rule, 201 | Casbin |
| 10 | DELETE | `/admin/casbin-policies` | Xoá rule (tham số trong body) | Casbin |
| 11 | GET | `/system/config` | Cấu hình công khai cho UI: tên tòa nhà, phụ đề, placeholder đăng nhập… | công khai |
| 12 | GET | `/admin/settings` | Toàn bộ cấu hình sửa được + mô tả | Casbin |
| 13 | PATCH | `/admin/settings` | Lưu cấu hình vào `CAU_HINH_HE_THONG` + ghi nhật ký | Casbin |

**Casbin phân quyền thế nào?** `config/casbin_model.conf` định nghĩa `r = sub, obj, act`; `p = sub, obj, act`; `g = _, _` (gán user → vai trò); hiệu lực `some(where (p.eft == allow))`; matcher `m = g(r.sub, p.sub) && keyMatch2(r.obj, p.obj) && r.act == p.act`. Nghĩa là: lấy vai trò của user qua `g`, so khớp **đường dẫn** theo mẫu `keyMatch2` (nên `/ho-khau/*` khớp `/ho-khau/7`) và so khớp **phương thức** HTTP. `CasbinPolicyEngine` dùng `casbin_sqlalchemy_adapter.Adapter(engine, db_class=CasbinRuleORM)` nên policy nằm trong bảng `CASBIN_RULE` (đa worker vẫn nhất quán); mỗi lần `enforce()` nó so marker `(max(id), count)` – nếu bảng đổi thì `load_policy()` lại. `require_permission()` gọi `enforce(user_id=str(id), obj=request.url.path, act=request.method)` và trả **403** "Bạn không có quyền truy cập chức năng này theo chính sách PyCasbin." khi bị từ chối. Policy mặc định nằm trong `seed.py` (`DEFAULT_CASBIN_POLICIES`), ADMIN được cấp quyền theo từng route cụ thể (least privilege) chứ không dùng `/admin/*`; `sync_user_role()` xoá vai trò cũ rồi thêm `g(user_id, role)` mỗi khi đổi vai trò.

**`adapters/outbound/`**: `models.py` (`TaiKhoanORM`, `PhienDangNhapORM`, `CasbinRuleORM`), `pg_repos.py` (`PostgresUserRepository`, `PostgresSessionRepository` – `get_by_jti`, `mark_revoked`, `touch_activity`, `revoke_all_for_user`), `security_adapters.py` (`Argon2PasswordHasher`, `PyJwtTokenService` HS256 với payload `sub`, `jti`, `iat`, `exp`), `casbin_service.py` (như trên).

---

## 10. Nhật ký truy cập (audit)

**`adapters/outbound/models.py`**: `NhatKyTruyCapORM` ánh xạ bảng `NHAT_KY_TRUY_CAP` – `id` BIGSERIAL, `tai_khoan_id` (FK `TAI_KHOAN`, RESTRICT), `hanh_dong`, `doi_tuong`, `du_lieu_thay_doi` JSONB, `dia_chi_ip` INET, `thoi_diem` TIMESTAMPTZ.

**`adapters/outbound/pg_audit.py`**: `PostgresAuditAdapter(AuditPort).record()` **không tự commit** – nó `add()` vào `uow.active_session` để nhật ký nằm trong cùng transaction với nghiệp vụ, và luôn chạy `sanitize_audit_payload()` trước khi lưu (CCCD/password/token bị che, chuỗi 12 số và JWT trong text bị thay bằng `[REDACTED_...]`). `query_audit_logs()` lọc theo `hanh_dong` (bằng đúng) và `doi_tuong` (ILIKE), sắp xếp `thoi_diem DESC, id DESC`, trả `(rows, total)` cho phân trang.

**`adapters/inbound/router.py`**: `GET /api/v1/admin/audit-logs` (tag "Audit & Giám sát", `require_permission`) với query `hanh_dong`, `doi_tuong`, `page` ≥ 1, `page_size` 1–100, trả `{items, total, page, page_size}`.

**Hệ thống ghi lại những hành động nào?** Bảng là **append-only**: chỉ có API đọc, không có API sửa/xoá. Các giá trị `hanh_dong` xuất hiện trong code: `LOGIN`, `LOGOUT`, `CREATE`, `UPDATE`, `CANCEL` (huỷ phiếu thu), `IMPORT` (nhập Excel), `UPSERT` (công nợ tồn đầu kỳ), `REMIND` (gửi nhắc nợ).

| Nhóm | Ví dụ đối tượng `doi_tuong` đã ghi |
|---|---|
| Đăng nhập / phiên | `TAI_KHOAN:<uuid>` khi LOGIN; `PHIEN_DANG_NHAP:<jti>` khi LOGOUT |
| Quản trị | `TAI_KHOAN:<uuid>` (tạo, sửa, đổi vai trò, đổi mật khẩu); `CASBIN_RULE` (thêm/gỡ policy); `CAU_HINH_HE_THONG` (đổi cấu hình, chỉ ghi danh sách `keys`) |
| Dân cư | `CAN_HO:<id>`, `HO_KHAU:<id>`, `NHAN_KHAU:<id>` |
| Thu phí | `KHOAN_THU:<id>`, `DOT_THU:<id>`, `PHIEU_THU:<id>`, `PHUONG_TIEN:<id>`, `CHI_SO_DICH_VU:<id>` |

Nhờ vậy ADMIN trả lời được câu hỏi kiểm toán: *ai* (tài khoản), *làm gì* (hành động), *trên bản ghi nào* (đối tượng), *thay đổi gì* (JSONB đã che PII), *từ IP nào*, *lúc nào*.

---

## 11. Giao diện Đăng nhập và Quản trị

**`auth/LoginPage.tsx`** – một thẻ `Card` rộng 420 px căn giữa màn hình (nền `#f0f5ff`): tiêu đề lấy `sysCfg.building_name` + phụ đề `sysCfg.app_subtitle` (gọi `useSystemConfig` → `GET /api/v1/system/config`), ô **Email** (icon `UserOutlined`, placeholder lấy `login_email_placeholder`, bắt buộc) và ô **Mật khẩu** (`Input.Password`, bắt buộc), nút **Đăng nhập** block có trạng thái `loading`. Khi lỗi hiện `Alert` đỏ phía trên form. `LoginPage.css` định nghĩa `.bm-login-card` (bóng đổ, viền `#e2e8f0`, bo 10 px) và `.bm-login-title` (màu `#1f4e79`, căn giữa).

**`auth/useLoginAction.ts`** – hook `useLoginAction()`: gửi `POST /auth/jwt/login` bằng `apiClient`, thành công thì `setSession(access_token, user)` và `navigate("/", { replace: true })`; lỗi 4xx hiện `err.response.data.detail`, lỗi mạng hiện "Không thể kết nối tới máy chủ. Vui lòng thử lại."; trả `{ errorMsg, submitting, submitLogin }`.

**`admin/AdminPage.tsx`** – trang `/quan-tri`: tiêu đề "Quản trị Hệ thống & Phân quyền", nút **Bảng điều khiển hệ thống** mở `grafana_url` (chỉ chấp nhận path nội bộ không bắt đầu `//` hoặc URL `http(s)://`, còn lại quay về `/grafana/`), và 4 tab:

| Tab | Component | Nội dung |
|---|---|---|
| Tài khoản nội bộ | `AdminUsersTab.tsx` | Bảng Email · Họ tên · Vai trò (Select đổi vai trò ngay trên dòng) · Hoạt động (Switch khóa/mở khóa); nút **Thêm tài khoản** mở Modal (email, họ tên, vai trò, mật khẩu ≥ 8) |
| Phân quyền theo vai trò | `AdminPoliciesTab.tsx` | Bảng Vai trò (Tag màu theo `ROLE_LABELS`) · Đường dẫn API · Phương thức · nút Xoá (có `Popconfirm`); Modal **Thêm quy tắc phân quyền** gồm Vai trò, Đường dẫn (gợi ý `/api/v1/ho-khau/*`), Phương thức GET/POST/PATCH/DELETE |
| Nhật ký hoạt động | bảng trong `AdminPage.tsx` | Thời điểm (dd/MM/yyyy) · Hành động (Tag theo `AUDIT_ACTION_LABELS`) · Đối tượng (`formatAuditTarget` rút gọn uuid) · Địa chỉ IP · Chi tiết (`formatAuditDetails`) |
| Cài đặt hệ thống | `AdminSettingsTab.tsx` | Form 2 nhóm "Thông tin tòa nhà & Báo cáo" và "Email nhắc nợ & Vận hành" (tên tòa nhà, phụ đề, tên Ban Quản trị, tiền tố tên tệp, tiền tố tiêu đề email, SMTP host/port/from/quota, `grafana_url`, các gợi ý mẫu, công tắc `include_template_samples`), nút **Lưu** → `PATCH /admin/settings` |

**`admin/useAdminData.ts`** – 4 `useQuery` (`admin-users`, `admin-policies`, `admin-audit`, `admin-settings`) và 5 `useMutation` (`createUserMut`, `updateUserMut`, `addPolicyMut`, `removePolicyMut`, `saveSettingsMut`, hàm này chuyển boolean thành `"true"/"false"` trước khi gửi). Sau mỗi thao tác thành công, hook hiện `message.success` và `invalidateQueries` cả `admin-audit` để tab nhật ký cập nhật ngay; lỗi thì đọc `detail` từ axios để hiện thông báo tiếng Việt.

---

## 12. Tóm tắt D05 – Thiết kế kiến trúc (v1.0, 17/11/2026)

1. **Kiến trúc lục giác (Hexagonal)** tách lõi nghiệp vụ khỏi hạ tầng: `adapters/` → `application/` → `domain/`; `domain/` là Python thuần, **cấm** import `fastapi`, `sqlalchemy`, `pydantic`, `casbin`, `smtplib`; Port là interface, Adapter là cài đặt thật, nối với nhau tại **Composition Root** `bootstrap.py`.
2. **Modular Hexagonal Monolith** = 5 Bounded Context + `shared/`: `identity` (UC01–03), `residence` (UC04–07, 15, 20), `billing` (UC08–12, 14, 17, 19, 20), `reporting` (UC13, 16), `audit` (UC18). Module không truy vấn chéo ORM mà gọi qua Port (ví dụ `billing` cần diện tích/số xe thì gọi `ResidenceQueryPort`).
3. **Dữ liệu**: PostgreSQL 16, 19 bảng (17 bảng SRS + `PHIEN_DANG_NHAP` + `CASBIN_RULE`), mọi FK `ON DELETE RESTRICT`, tiền `NUMERIC(14,0)`, thời gian `TIMESTAMPTZ`, partial unique index cho BR01/BR07, `chu_ho_id` DEFERRABLE.
4. **Đồng thời & tài chính**: `SELECT ... ORDER BY id ASC FOR UPDATE` (triệt deadlock), mã phiếu `PT-YYYYMM-XXXX` sinh atomic, `idempotency_key` chống bấm đúp, `DA_KHOA` đóng băng kỳ kế toán.
5. **Bảo mật**: Argon2 cho mật khẩu; JWT HS256 + bảng phiên để idle 30 phút và thu hồi tức thì; khóa 15 phút sau 5 lần sai; **AES-256-GCM + HMAC-SHA256 blind index + last4** cho CCCD; masking fail-safe `********1234` (chỉ `TO_TRUONG` giải mã); log scrubber chặn CCCD/JWT.
6. **Khóa bí mật**: Docker Secrets `/etc/bluemoon/secrets` (0400) mount vào `/run/secrets/*`, đọc qua `SecretProviderPort`, key versioning `v1:`, dự phòng mã hóa bằng SOPS/age – không đặt trong `.env`.
7. **Phân quyền**: PyCasbin RBAC lưu trong `CASBIN_RULE` qua `casbin-sqlalchemy-adapter` (bỏ `policy.csv` để chạy được nhiều worker), matcher `g(r.sub,p.sub) && keyMatch2(r.obj,p.obj) && r.act==p.act`.
8. **Nền & giám sát**: Outbox `LICH_SU_NHAC_NO` + `BackgroundTasks` + rate-limit (≤ 300 thư/ngày); 3 mạng Docker `edge_net`/`internal_net`/`data_net`; LGTM (Loki 30 ngày, Prometheus 15 ngày, Grafana Unified Alerting → Discord ≤ 1 phút); backup `pg_dump | gzip | age` 02:00 hằng ngày, giữ 30 bản.
9. **Frontend**: React 18 + Vite + TypeScript + Ant Design 5 (`vi_VN`) + TanStack Query v5 + type sinh từ OpenAPI, 12 màn hình SC01–SC12, 100% tiếng Việt.
10. **Lộ trình**: Sprint 0 khung + 19 bảng + secrets → Sprint 1 identity/audit/residence lõi → Sprint 2 nhân khẩu, tạm trú, import Excel → Sprint 3 lõi billing → Sprint 4 phương tiện/chỉ số/báo cáo/alert → T13–T14 UAT, Data Migration, tag `v1.0.0`.
11. **Chống over-engineering**: không Redis, không Celery/RabbitMQ, không Vault, không Alertmanager riêng; toàn stack Docker ~2,6 GB RAM trên VPS 4 GB.
12. Điểm em thấy đáng học nhất: mọi quyết định kiến trúc trong D05 đều ghi kèm **lý do và ràng buộc** (NFR/BR nào), nên đọc xong hiểu ngay vì sao chọn, không chỉ chọn cái gì.

---

## 13. Tổng kết phần Nền tảng, Đăng nhập & Phân quyền

**Phần của em gồm:** 7 file gốc của repo (README, AGENT, LICENSE, `.env.example`, `.gitignore`, `.dockerignore`, `.pre-commit`), cấu hình backend (pyproject, uv.lock, Dockerfile, `.dockerignore`, alembic.ini, `alembic/env.py`), 2 migration (**19 bảng** + `CAU_HINH_HE_THONG`), toàn bộ `backend/app/shared/` (13 file: lỗi, tiền, che CCCD, quy tắc upload, DB, Unit of Work, cấu hình hệ thống, ports, AES-GCM/HMAC, secrets, log JSON, chặn Excel), `backend/app/config/` (settings + casbin model), `bootstrap.py`/`main.py`/`seed.py`, module `identity` (10 file) và `audit` (3 file) – tổng **13 API** đăng nhập/quản trị + 1 API nhật ký, 4 bảng (`TAI_KHOAN`, `PHIEN_DANG_NHAP`, `CASBIN_RULE`, `NHAT_KY_TRUY_CAP`), trang Đăng nhập và trang Quản trị 4 tab, tài liệu D05.

**Luồng chính:** container `api` chạy `alembic upgrade head` → `app.seed` (tạo admin Argon2 + policy Casbin + cấu hình mặc định) → uvicorn; người dùng mở `/login` (tên tòa nhà lấy từ `/system/config`) → `POST /auth/jwt/login` → kiểm tra `is_active`, `locked_until`, mật khẩu Argon2 → tạo `PHIEN_DANG_NHAP` (jti, idle 30 phút, tuyệt đối 12 giờ) + ghi `LOGIN` → trả JWT → mọi request sau mang `Authorization: Bearer`, `get_current_user` kiểm tra phiên rồi `require_permission` hỏi Casbin `(user_id, path, method)` → sai thì 403; ADMIN vào `/quan-tri` quản lý tài khoản, rule phân quyền, đọc nhật ký, sửa cấu hình – mỗi thay đổi đều ghi `NHAT_KY_TRUY_CAP` trong cùng transaction; đăng xuất/đổi mật khẩu/đổi vai trò gán `revoked_at` để token cũ mất hiệu lực ngay.

**3 điều học được:**
1. **Ranh giới tầng là thứ kiểm chứng được, không phải khẩu hiệu.** Vì `domain/` cấm import thư viện hạ tầng và có hook `scripts/check_architecture.py` trong pre-commit, quy tắc Hexagonal không bị "trôi" dần; đổi lại test nghiệp vụ chạy bằng Python thuần, không cần CSDL.
2. **Bảo mật phải là mặc định (fail-safe), không phải tùy chọn.** CCCD lưu 3 cột (mã hóa + HMAC + 4 số cuối) để vừa tra cứu được vừa không lộ; DTO mặc định trả `********1234`; log và audit đều scrub trước khi ghi; secret chỉ đọc từ `/run/secrets`. Mọi lớp đều "che trước, mở sau".
3. **Một nguồn sự thật cho quyền và phiên.** Quyền nằm trong bảng `CASBIN_RULE` (sửa trên web, mọi worker thấy ngay), phiên nằm trong `PHIEN_DANG_NHAP` (thu hồi tức thì dù JWT còn hạn) – nhờ vậy "đăng xuất" và "khóa tài khoản" có hiệu lực thật, đúng yêu cầu NFR01.

## Bảng tra nhanh file → nội dung

| File / nhóm file | Nội dung chính |
|---|---|
| `README.md`, `AGENT.md` | Dự án, vai trò, công nghệ; quy tắc kiến trúc/bảo mật/git bắt buộc |
| `.env.example` | Biến môi trường không nhạy cảm (bí mật ở Docker Secrets) |
| `.pre-commit-config.yaml` | ruff, check_architecture, tsc + lint |
| `backend/pyproject.toml`, `uv.lock` | 16 thư viện chạy + 4 thư viện dev; cấu hình ruff/pytest |
| `backend/Dockerfile` | Multi-stage, non-root uid 10001, CMD migrate → seed → uvicorn 2 worker |
| `backend/alembic.ini`, `alembic/env.py` | Cấu hình Alembic; URL DB lấy từ secret, metadata 19 bảng |
| `alembic/versions/0001_initial_19_tables.py` | 19 bảng + partial index + FK DEFERRABLE |
| `alembic/versions/0002_system_settings_table.py` | Bảng `CAU_HINH_HE_THONG` |
| `shared/domain/exceptions.py` | `DomainException` + 5 lớp lỗi mang mã HTTP |
| `shared/domain/money.py` | Value object `Money` (int VNĐ) |
| `shared/domain/pii_masker.py` | `mask_cccd`, `scrub_pii_text`, `sanitize_audit_payload` |
| `shared/domain/upload_rules.py` | Giới hạn 10 MiB / 50 MiB / 20 000 dòng, chặn công thức |
| `shared/adapters/persistence/{database,uow}.py` | `Base`, engine/session factory, `SQLAlchemyUnitOfWork` |
| `shared/adapters/persistence/system_settings.py` | `SystemSettingORM` + đọc/ghi/kiểm tra cấu hình |
| `shared/application/ports.py` | 6 Port dùng chung (UoW, Secret, CccdCrypto, Audit, Mail, Export) |
| `shared/adapters/crypto/aes_hmac.py` | `AesHmacCccdCrypto` – AES-256-GCM + HMAC-SHA256, tiền tố `v1:` |
| `shared/adapters/secrets/docker_secret.py` | `DockerSecretProvider` đọc `/run/secrets/*` |
| `shared/adapters/logging/loki_json.py` | `PiiScrubbingJsonFormatter`, `configure_json_logging` |
| `shared/adapters/files/excel_guard.py` | Chống zip bomb/XXE/công thức, đọc `.xlsx` an toàn |
| `config/settings.py`, `config/casbin_model.conf` | Settings không nhạy cảm; mô hình RBAC `r/p/g` |
| `bootstrap.py` | Composition Root: `AppContainer`, `build_container`, các `build_*_use_cases` |
| `main.py` | Tạo FastAPI, middleware, exception handler, 5 router, `/health`, `/metrics` |
| `seed.py` | Admin đầu tiên + `DEFAULT_CASBIN_POLICIES` + cấu hình mặc định |
| `identity/domain/{entities,session_policy}.py` | `UserAccount`, `AuthSession`; khóa 5 lần/15 phút, idle 30 phút, độ mạnh mật khẩu |
| `identity/application/{ports,use_cases}.py` | 5 Port + `IdentityUseCases` (10 nghiệp vụ) |
| `identity/adapters/inbound/{dependencies,router}.py` | `get_current_user`, `require_permission`; 13 endpoint |
| `identity/adapters/outbound/*` | ORM 3 bảng, repository, Argon2 + JWT, `CasbinPolicyEngine` |
| `audit/*` | `NHAT_KY_TRUY_CAP` append-only + `GET /admin/audit-logs` |
| `frontend/src/features/auth/*` | Trang đăng nhập + hook gọi `/auth/jwt/login` |
| `frontend/src/features/admin/*` | Trang Quản trị 4 tab + hook `useAdminData` |
| `docs/D05_Thiet_ke_kien_truc.docx` | Thiết kế kiến trúc Modular Hexagonal + bảo mật + hạ tầng |
