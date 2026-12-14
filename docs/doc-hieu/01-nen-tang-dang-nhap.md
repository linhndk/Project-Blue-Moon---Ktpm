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
