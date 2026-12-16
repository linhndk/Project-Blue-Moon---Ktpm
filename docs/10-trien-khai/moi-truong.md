# Môi trường Triển khai – BlueMoon-FMS

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Nguồn: `docker-compose.yml`, `docs/D01_Thong_tin_chung_du_an.docx`, `infra/nginx/nginx.conf`.

## 1. Yêu cầu phần cứng & phần mềm

| Thành phần | Môi trường Dev (Windows) | Môi trường Production (VPS) |
|---|---|---|
| Hệ điều hành | Windows 10/11 (WSL2) | Ubuntu 22.04 LTS |
| CPU / RAM / Ổ cứng | ≥ 2 vCPU, ≥ 4 GB RAM trống cho Docker, ≥ 10 GB SSD | 2 vCPU, 4 GB RAM, 40 GB SSD |
| Runtime | Docker Desktop + Git Bash | Docker Engine + Docker Compose v2 + `age` |
| Tổng RAM cấp cho 8 container | ~`2.608 MB` (`~2.6 GB`) theo `mem_limit` | ~`2.6 GB` (dư ~1.4 GB cho OS & `pg_dump`) |

## 2. Chi tiết 8 Container, Cổng & Tài nguyên (`docker-compose.yml`)

| # | Service | Container name | Image / Dockerfile | RAM limit | Mạng Docker | Cổng / Truy cập |
|---|---|---|---|---|---|---|
| 1 | `nginx` | `bluemoon_nginx` | `infra/nginx/Dockerfile` (`nginxinc/nginx-unprivileged:1.31-alpine`) | `128m` | `edge_net`, `internal_net` | Mở ra host **`80:8080`**, **`443:8443`** |
| 2 | `api` | `bluemoon_api` | `backend/Dockerfile` (`python:3.12-slim`) | `640m` | `internal_net`, `data_net` | Nội bộ `:8000` (qua Nginx `/api/`) |
| 3 | `db` | `bluemoon_db` | `postgres:16-alpine` | `768m` | `data_net` (`internal: true`) | Nội bộ `:5432` (cô lập khỏi Internet) |
| 4 | `loki` | `bluemoon_loki` | `grafana/loki:3.2.0` | `384m` | `internal_net` | Nội bộ `:3100` (giữ log `720h`) |
| 5 | `promtail` | `bluemoon_promtail` | `grafana/promtail:3.2.0` | `64m` | `internal_net` | Nội bộ `:9080` (đọc `docker.sock`) |
| 6 | `prometheus` | `bluemoon_prometheus` | `prom/prometheus:v2.55.1` | `320m` | `internal_net` | Nội bộ `:9090` (lưu `15d`) |
| 7 | `postgres_exporter` | `bluemoon_pg_exporter` | `prometheuscommunity/postgres-exporter:v0.16.0` | `48m` | `internal_net`, `data_net` | Nội bộ `:9187` |
| 8 | `grafana` | `bluemoon_grafana` | `grafana/grafana:11.3.0` | `256m` | `internal_net` | Nội bộ `:3000` (qua Nginx `/grafana/`) |

## 3. Lưu trữ bền vững (Docker Volumes) & Secrets

- **4 Volumes:** `pg_data` (dữ liệu PostgreSQL), `loki_data` (log 30 ngày), `prometheus_data` (metric 15 ngày), `grafana_data` (trạng thái dashboard).
- **6 Docker Secrets** (mount read-only vào `/run/secrets/*`): `cccd_enc_key`, `cccd_hmac_key`, `jwt_secret`, `db_password`, `smtp_password`, `grafana_admin_password`. Trên dev nằm ở `./secrets/`, trên VPS đặt tại `/etc/bluemoon/secrets` (`chmod 0400`).

## 4. Lệnh bật / tắt & kiểm tra vận hành

```powershell
# Bật toàn bộ stack
docker compose up -d --build

# Xem trạng thái và healthcheck 8 container
docker compose ps

# Xem log trực tiếp của API hoặc Nginx
docker compose logs -f api nginx

# Tắt container (giữ nguyên dữ liệu trong pg_data)
docker compose down
```

*(Ảnh chụp `docker compose ps` thực tế với 8 container đang chạy `Up` / `healthy` trên Windows 11, ngày 16/12/2026:)*

![Trạng thái 8 container docker compose ps](images/docker-compose-ps.png)
