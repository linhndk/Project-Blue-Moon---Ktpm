# Sơ đồ Triển khai (Deployment Diagram) – BlueMoon-FMS

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Nguồn: `docker-compose.yml`, `infra/nginx/nginx.conf`, `infra/*`, `scripts/*` và `docs/D05_Thiet_ke_kien_truc.docx`.

## 1. Kiến trúc 8 Container & 3 Mạng Docker

```mermaid
flowchart TB
    User(["Người dùng nội bộ<br/>ADMIN / TO_TRUONG / KE_TOAN"])
    Discord(["Discord Webhook<br/>Cảnh báo SLA ≤ 1 phút"])
    SMTP(["Máy chủ SMTP<br/>Gửi email nhắc nợ"])
    Backup(["Lưu trữ ngoài<br/>*.dump.gz.age (30 ngày)"])

    subgraph VPS["Docker Host (VPS 2 vCPU / 4 GB RAM – tổng giới hạn ~2.6 GB)"]
        subgraph EDGE["edge_net (công khai cổng 80/443)"]
            NGINX["bluemoon_nginx<br/>nginx-unprivileged 1.31 + React SPA<br/>128m · 80:8080 / 443:8443"]
        end

        subgraph INTERNAL["internal_net (giám sát & ứng dụng)"]
            API["bluemoon_api<br/>Python 3.12 + FastAPI (uvicorn 2 workers)<br/>640m · read_only · /run/secrets/*"]
            GRAFANA["bluemoon_grafana<br/>Grafana 11.3.0 (/grafana/)<br/>256m · Unified Alerting"]
            PROM["bluemoon_prometheus<br/>Prometheus v2.55.1 (15d)<br/>320m"]
            LOKI["bluemoon_loki<br/>Loki 3.2.0 (720h / 30d)<br/>384m"]
            PROMTAIL["bluemoon_promtail<br/>Promtail 3.2.0<br/>64m · đọc docker.sock"]
            PGEXP["bluemoon_pg_exporter<br/>postgres-exporter v0.16.0<br/>48m · :9187"]
        end

        subgraph DATA["data_net (internal: true – cô lập hoàn toàn)"]
            DB[("bluemoon_db<br/>PostgreSQL 16 Alpine<br/>768m · Volume pg_data")]
        end

        SECRETS["Docker Secrets (/run/secrets/*)<br/>cccd_enc_key, cccd_hmac_key, jwt_secret,<br/>db_password, smtp_password, grafana_admin_password"]
    end

    User -->|"HTTPS 443 / HTTP 80"| NGINX
    NGINX -->|"proxy /api/"| API
    NGINX -->|"proxy /grafana/ + WS"| GRAFANA
    API -->|"SQLAlchemy + psycopg"| DB
    PGEXP -->|"đọc pg_stat"| DB
    PROM -->|"/metrics (15s)"| API
    PROM -->|":9187 (15s)"| PGEXP
    PROMTAIL -->|"JSON logs"| LOKI
    GRAFANA -->|"truy vấn metric"| PROM
    GRAFANA -->|"truy vấn log"| LOKI
    GRAFANA -->|"Alert webhook"| Discord
    API -->|"aiosmtplib (TLS 587)"| SMTP
    SECRETS -. "mount read-only" .-> API
    SECRETS -. "mount read-only" .-> DB
    SECRETS -. "mount read-only" .-> PGEXP
    SECRETS -. "mount read-only" .-> GRAFANA
    DB -->|"cron 02:00 pg_dump | gzip | age"| Backup
```

## 2. Phân bổ tài nguyên & Bảo mật mạng

| Container | Image / Build | Mạng tham gia | Giới hạn RAM | Lưu trữ / Ghi chú bảo mật |
|---|---|---|---|---|
| `bluemoon_nginx` | Build từ `infra/nginx/Dockerfile` | `edge_net`, `internal_net` | `128m` | Non-root `101:101`, `read_only`, `cap_drop: ALL`, rate-limit login `10r/m` |
| `bluemoon_api` | Build từ `backend/Dockerfile` | `internal_net`, `data_net` | `640m` | Non-root `10001:10001`, `read_only`, đọc 5 Docker Secrets |
| `bluemoon_db` | `postgres:16-alpine` | `data_net` (`internal: true`) | `768m` | Volume `pg_data`, `shared_buffers=256MB`, đọc `db_password` |
| `bluemoon_loki` | `grafana/loki:3.2.0` | `internal_net` | `384m` | Volume `loki_data`, giữ log `720h` (30 ngày) |
| `bluemoon_promtail` | `grafana/promtail:3.2.0` | `internal_net` | `64m` | Chỉ lấy log của `bluemoon_api` và `bluemoon_nginx` |
| `bluemoon_prometheus` | `prom/prometheus:v2.55.1` | `internal_net` | `320m` | Volume `prometheus_data`, giữ metric `15d` |
| `bluemoon_pg_exporter` | `prometheuscommunity/postgres-exporter:v0.16.0` | `internal_net`, `data_net` | `48m` | Đọc `db_password` qua secret, phơi metric `:9187` |
| `bluemoon_grafana` | `grafana/grafana:11.3.0` | `internal_net` | `256m` | Volume `grafana_data`, `GF_USERS_ALLOW_SIGN_UP=false`, subpath `/grafana/` |
