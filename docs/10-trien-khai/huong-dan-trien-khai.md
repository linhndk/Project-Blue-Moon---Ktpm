# Hướng dẫn Triển khai Hệ thống – BlueMoon-FMS (Windows & VPS)

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Nguồn: `README.md`, `docker-compose.yml`, `.env.example`, `scripts/init_dev_secrets.sh`, `scripts/backup_db.sh`, `scripts/restore_db.sh`.
> **Lưu ý:** Để dựng đủ 8 container Docker cần mã nguồn đầy đủ của cả 5 thành viên (khi repo nhóm đã merge đủ phần Người 3 & Người 4).

## 1. Chuẩn bị công cụ trên Windows 10/11

1. Cài **Docker Desktop** (bật WSL2 backend) và khởi động trước khi chạy lệnh:
   ```powershell
   winget install Docker.DockerDesktop
   ```
2. Cài **Git for Windows** (đi kèm Git Bash để chạy các script `.sh`):
   ```powershell
   winget install Git.Git
   ```

## 2. Cấu hình biến môi trường & Docker Secrets

Tại thư mục gốc dự án:

1. **Tạo file `.env` từ mẫu:**
   ```powershell
   Copy-Item .env.example .env
   ```
   `.env` chỉ chứa cấu hình không nhạy cảm (`APP_ENV=development`, `POSTGRES_DB=bluemoon_fms`, `POSTGRES_USER=bluemoon_app`, `INITIAL_ADMIN_EMAIL=admin@bluemoon-fms.local`, `SMTP_DAILY_QUOTA=300`, `SESSION_IDLE_TIMEOUT_MINUTES=30`...).

2. **Tạo 6 tệp Docker Secrets bằng Git Bash:**
   ```bash
   ./scripts/init_dev_secrets.sh ./secrets
   ```
   Script tự sinh 6 tệp trong `./secrets/` (đã được `.gitignore` loại trừ):
   - `cccd_enc_key`, `cccd_hmac_key`, `jwt_secret` (32 byte ngẫu nhiên base64)
   - `db_password`, `grafana_admin_password` (24 ký tự ngẫu nhiên)
   - `smtp_password` (thay bằng App Password thật nếu muốn gửi mail thật)

## 3. Khởi chạy toàn bộ 8 container

1. **Build và khởi chạy nền:**
   ```powershell
   docker compose up -d --build
   ```
   *(Lần đầu mất khoảng 5–15 phút để tải image PostgreSQL 16, Loki, Promtail, Prometheus, Grafana và build Frontend + Backend.)*
2. **Kiểm tra trạng thái 8 container:**
   ```powershell
   docker compose ps
   ```
   Container `bluemoon_api` khi khởi động tự chạy `alembic upgrade head && python -m app.seed && uvicorn ...`, không cần tạo bảng bằng tay.
3. **Truy cập kiểm tra:**
   - **Ứng dụng web:** `http://127.0.0.1/` — đăng nhập mặc định ở dev: `admin@bluemoon-fms.local` / `BlueMoon@Admin2026!`
   - **Swagger API (môi trường dev):** `http://127.0.0.1/api/docs`
   - **Grafana Giám sát:** `http://127.0.0.1/grafana/` (user `admin`, mật khẩu nằm trong `./secrets/grafana_admin_password`)
4. **Dừng hệ thống:**
   ```powershell
   docker compose down
   ```

## 4. Sao lưu & Phục hồi dữ liệu (Production / NFR06)

1. **Sao lưu hằng ngày lúc 02:00 (cron trên VPS):**
   ```bash
   AGE_RECIPIENT="<age-public-key>" ./scripts/backup_db.sh
   ```
   Tạo file `/var/backups/bluemoon/bluemoon_YYYYMMDD_HHMMSS.dump.gz.age` (`pg_dump -Fc | gzip -9 | age`) và tự xóa bản cũ quá `30` ngày (`BACKUP_RETENTION_DAYS=30`).
2. **Phục hồi & kiểm tra toàn vẹn:**
   ```bash
   AGE_IDENTITY=/path/to/age_secret.key ./scripts/restore_db.sh /var/backups/bluemoon/bluemoon_xxx.dump.gz.age
   ```
   Script giải mã `age`, chạy `pg_restore --clean --if-exists`, kiểm tra schema `public` có `>= 20` bảng và đếm bản ghi `TAI_KHOAN`, `CASBIN_RULE`.
