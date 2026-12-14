# Mã nguồn & cách build – BlueMoon-FMS

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Nguồn: cấu trúc thật của repo nhóm (lệnh `find`, 14/12/2026) và repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`).
> **Kết luận trước:** repo nhóm chỉ chứa **một phần** mã nguồn (chia theo 5 người), nên **chưa build/chạy full hệ thống được**. Mục 6 ghi rõ thiếu gì và cách chạy thử.

## 1. Cấu trúc thư mục repo nhóm (thực tế)

```text
nhom/                                  # 55 file backend, 32 file frontend, 52 file docs (tổng 148, ngày 14/12/2026)
├── README.md · AGENT.md · LICENSE
├── .env.example · .gitignore · .dockerignore · .pre-commit-config.yaml
├── backend/
│   ├── pyproject.toml · uv.lock · Dockerfile · .dockerignore · alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/0001_initial_19_tables.py · 0002_system_settings_table.py
│   ├── app/                            # 44 file
│   │   ├── main.py · bootstrap.py · seed.py
│   │   ├── config/settings.py · config/casbin_model.conf
│   │   ├── modules/identity/           # domain, application, adapters (inbound + outbound)
│   │   ├── modules/audit/              # inbound router + outbound models/pg_audit
│   │   ├── modules/residence/          # Người 2
│   │   └── shared/
│   │       ├── domain/                 # exceptions, money, pii_masker, upload_rules
│   │       ├── application/ports.py
│   │       └── adapters/               # persistence, crypto, secrets, logging, files
│   └── tests/
│       ├── unit/test_residence_and_identity.py · unit/test_residence_sprint2.py
│       └── integration/test_sprint1_e2e.py
├── frontend/
│   ├── package.json · package-lock.json · vite.config.ts · tsconfig.json
│   ├── eslint.config.js · index.html · .gitignore · tsconfig.tsbuildinfo
│   └── src/
│       ├── main.tsx · App.tsx · index.css
│       ├── app/                        # apiClient.ts, authContext.tsx, queryClient.ts
│       ├── features/auth/              # LoginPage.tsx, LoginPage.css, useLoginAction.ts
│       ├── features/admin/             # AdminPage, 3 tab, useAdminData.ts
│       ├── features/residence/         # Người 2
│       └── shared/                     # api/, components/AppLayout.tsx, utils/format.ts
├── docs/                               # 52 file tài liệu (01…11, doc-hieu, 2 file .docx)
└── slides/
```

Phần mã nguồn của từng người nằm đúng đường dẫn như repo gốc (nhóm không sửa code), nhờ vậy chỉ cần chép thêm thư mục còn thiếu là dựng được nguyên dự án.

## 2. Backend – Python 3.12 + uv

`backend/pyproject.toml`: `requires-python = ">=3.12"`, phụ thuộc chính `fastapi`, `uvicorn[standard]`, `sqlalchemy>=2.0.36`, `psycopg[binary]`, `alembic`, `pydantic-settings`, `casbin` + `casbin-sqlalchemy-adapter`, `cryptography`, `argon2-cffi`, `pyjwt`, `prometheus-client`, `openpyxl`, `reportlab`, `aiosmtplib`, `python-multipart`; nhóm `dev` gồm `pytest`, `pytest-cov`, `ruff`, `httpx`.

```bash
cd backend
uv sync --dev                                  # cài đúng phiên bản trong uv.lock
uv run uvicorn app.main:app --reload --port 8000   # chạy API ở http://127.0.0.1:8000
uv run alembic upgrade head                    # tạo 19 bảng + CAU_HINH_HE_THONG
uv run python -m app.seed                      # seed admin + policy Casbin + cấu hình mặc định
```

Kiểm tra chất lượng mã (đúng như CI và `.pre-commit-config.yaml`):

```bash
uv run ruff check app tests scripts            # lint (line-length 100, cấm import tương đối)
uv run python scripts/check_architecture.py    # kiểm tra ranh giới Hexagonal
```

Cấu hình: `.env` (không chứa bí mật) + Docker Secrets tại `/run/secrets/*` (`cccd_enc_key`, `cccd_hmac_key`, `jwt_secret`, `db_password`, `smtp_password`, `grafana_admin_password`). Khi chạy ngoài Docker, `DockerSecretProvider` đọc biến `BLUEMOON_TEST_<TÊN_SECRET>` để thay thế — hữu ích cho unit test.

## 3. Frontend – React 18 + TypeScript + Vite

`frontend/package.json`: React 18.3, Ant Design 5.22, `@tanstack/react-query` 5, `axios`, `react-router-dom` 6, `dayjs`; dev: Vite 5, TypeScript 5.6, ESLint 10, `openapi-typescript`.

```bash
cd frontend
npm ci                 # cài theo package-lock.json
npm run dev            # Vite cổng 5173, proxy /api -> http://localhost:8000
npm run build          # tsc -b && vite build  (thư mục dist/)
npm run lint           # eslint src
npx tsc --noEmit       # chỉ kiểm tra kiểu
npm run gen:api        # sinh src/shared/api/schema.d.ts từ ../docs/openapi.json
```

`vite.config.ts` khai báo `server.port = 5173` và proxy `/api` sang backend 8000, nên khi dev chỉ cần mở `http://localhost:5173`.

## 4. Docker Compose – 8 container (repo tham khảo)

`docker-compose.yml` ở repo gốc (chưa chép vào repo nhóm) dựng:

| Service | Vai trò | Ghi chú bảo mật |
|---|---|---|
| `nginx` | reverse proxy + phục vụ SPA, cổng `80:8080` / `443:8443` | `read_only`, `cap_drop: ALL`, healthcheck `wget` |
| `api` | FastAPI, image từ `backend/Dockerfile` | non-root uid `10001`, `read_only`, 5 Docker Secrets |
| `db` | PostgreSQL 16 alpine | `POSTGRES_PASSWORD_FILE`, mạng `data_net` (`internal: true`) |
| `loki`, `promtail` | thu thập & lưu log container | — |
| `prometheus`, `postgres_exporter` | thu thập số liệu, `/metrics` | — |
| `grafana` | bảng điều khiển tại `/grafana/` | mật khẩu qua secret |

Khởi chạy lần đầu (theo `README.md` gốc):

```bash
cp .env.example .env
./scripts/init_dev_secrets.sh ./secrets      # sinh 6 file secret, chmod 600
docker compose up -d --build
```

`backend/Dockerfile` là multi-stage; `CMD` của container `api` tự chạy chuỗi:

```text
alembic upgrade head && python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
```

Nghĩa là **không cần tạo bảng bằng tay** — container tự migrate rồi seed khi khởi động.

## 5. CI – `.github/workflows/ci.yml` (repo tham khảo)

Chạy khi `pull_request` và `push` vào `develop` / `main`, gồm 4 job:

| Job | Nội dung |
|---|---|
| `backend` | `astral-sh/setup-uv` → `uv sync --dev` → `uv run ruff check app tests scripts` → `uv run python scripts/check_architecture.py` → `uvx bandit -r app -ll -q` → `uv run pytest tests/unit --cov=app/shared/domain --cov=app/modules --cov-report=term-missing` |
| `frontend` | Node 22 + cache npm → `npm ci` → `npx tsc --noEmit` → `npm run lint` → `npm run build` |
| `security-precheck` | Gitleaks quét toàn bộ lịch sử commit; Trivy FS quét `vuln,misconfig,secret` mức HIGH/CRITICAL |
| `build-and-scan-images` | build image `api` và `nginx` rồi quét CVE; chỉ push GHCR khi nhánh `main` và mọi cổng kiểm tra đạt |

Chạy tương đương trên máy: `./scripts/ci_local.sh --quick` (bỏ qua build Docker image).

## 6. Chạy test

```bash
cd backend
uv run pytest tests/unit -v                    # test nhanh, không cần CSDL
uv run pytest tests/unit --cov=app --cov-report=term-missing
uv run pytest tests/integration -v             # CẦN PostgreSQL 16 thật
```

Test tích hợp chỉ thật sự chạy khi có biến `BLUEMOON_INTEGRATION_DB_URL` (xem `pytestmark = pytest.mark.skipif(...)` trong `tests/integration/test_sprint1_e2e.py`), nếu không sẽ **skip**.

**Repo nhóm hiện có 3 file test** (2 unit + 1 integration). Các test phục vụ phần Người 1 nằm trong repo tham khảo nhưng **chưa được chép**:

| File test (repo tham khảo) | Kiểm tra gì |
|---|---|
| `tests/unit/test_residence_and_identity.py` | `test_session_idle_timeout_and_lockout`, `test_password_strength_and_audit_sanitization` — **đã có** trong repo nhóm |
| `tests/unit/test_security_hardening.py` | `get_client_ip`, 422 không phản chiếu dữ liệu nhập |
| `tests/unit/test_system_settings.py` | cấu hình hệ thống, mật khẩu admin khởi tạo ở production |
| `tests/unit/test_money_and_pii.py` | `Money`, che PII, AES-GCM/HMAC CCCD |
| `tests/unit/test_architecture_boundaries.py` | ranh giới Hexagonal (dùng `scripts/check_architecture.py`) |
| `tests/unit/test_health_api.py` | `/api/v1/health`, `/metrics` |
| `tests/integration/test_sprint1_e2e.py` | luồng đăng nhập → tạo hộ khẩu → phân quyền (cần PostgreSQL) |

## 7. Vì sao repo nhóm **chưa build full**

| # | Thiếu gì | Hệ quả |
|---|---|---|
| 1 | `backend/app/modules/billing/`, `backend/app/modules/reporting/` (Người 3, 5) | `app/main.py` và `app/bootstrap.py` import 2 module này → `uvicorn app.main:app` báo `ModuleNotFoundError`, API không khởi động |
| 2 | `backend/scripts/check_architecture.py`, `backend/tests/unit/test_security_hardening.py`… | Không chạy được bước kiểm tra kiến trúc và 4 file test phần nền tảng |
| 3 | `frontend/src/features/billing/`, `frontend/src/features/dashboard/`, `frontend/src/features/residence/TempResidencePage.tsx` | `frontend/src/App.tsx` import các trang này → `npm run build` / `npm run dev` báo lỗi module không tồn tại |
| 4 | `docker-compose.yml`, `infra/`, `scripts/`, `templates/`, `.github/workflows/ci.yml`, `docs/openapi.json` | Không dựng được stack Docker, không chạy lại được CI và `npm run gen:api` |

**Tình trạng kiểm thử:** 16 ca chức năng và 9 ca tích hợp của phần 1 đã chạy và đạt trên bản sao đầy đủ mã nguồn; 40 ca giao diện chưa bấm được vì thiếu các tệp ở trên — chi tiết `docs/08-kiem-thu/ket-qua/01-nen-tang-dang-nhap.md`.

**Muốn chạy thử toàn hệ thống:** chép nốt các thư mục còn thiếu từ repo tham khảo (giữ nguyên đường dẫn), cài `uv` + Node 22 + Docker, rồi làm theo mục 2–4. Sau khi có đủ mã nguồn, chuỗi `alembic upgrade head` → `python -m app.seed` → `uvicorn` là hệ thống chạy được với 19 bảng và tài khoản ADMIN mặc định.
