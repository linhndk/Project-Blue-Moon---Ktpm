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
