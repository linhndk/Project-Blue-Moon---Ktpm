# Sơ đồ thành phần (Component Diagram) – BlueMoon-FMS

> Người thực hiện: **Linh (Người 2)** · Nguồn: Hình 1 trong D02, tài liệu D05 và cấu trúc thư mục `backend/app/`.

## 1. Kiến trúc tổng thể (hình gốc trong D02)

![Kiến trúc tổng thể](images/kien-truc-tong-the.png)

## 2. Sơ đồ thành phần

```mermaid
flowchart LR
    U["🖥️ Trình duyệt<br/>(Admin, Tổ trưởng, Kế toán)"]

    subgraph FE["Frontend – React 18 + Vite + Ant Design"]
        FE1["AppLayout<br/>(menu theo vai trò)"]
        FE2["features/auth, admin"]
        FE3["features/residence"]
        FE4["features/billing"]
        FE5["features/dashboard"]
        FE6["apiClient (axios + JWT)"]
    end

    NG["Nginx<br/>reverse proxy, HTTPS"]

    subgraph API["Backend API – FastAPI (Modular Hexagonal Monolith)"]
        direction TB
        subgraph IN["Inbound adapters (router + schemas)"]
            R1["identity / audit"]
            R2["residence"]
            R3["billing"]
            R4["reporting"]
        end
        subgraph CORE["Lõi nghiệp vụ: application + domain"]
            M1["identity"]
            M2["residence"]
            M3["billing"]
            M4["reporting"]
            M5["audit"]
            SH["shared (UoW, Money, PII masker)"]
        end
        subgraph OUT["Outbound adapters"]
            O1["PostgreSQL repos (SQLAlchemy)"]
            O2["Casbin policy"]
            O3["AES-GCM + HMAC (CCCD)"]
            O4["SMTP mail"]
            O5["Excel / PDF exporter"]
        end
        BOOT["bootstrap.py<br/>(Composition Root – nối Port ↔ Adapter)"]
    end

    DB[("PostgreSQL 16<br/>19 bảng")]
    SMTP["SMTP server"]
    MON["Prometheus / Loki / Grafana"]

    U --> FE1 --> FE6
    FE2 & FE3 & FE4 & FE5 --> FE6
    FE6 -->|"HTTPS /api/v1"| NG --> IN
    R1 --> M1 & M5
    R2 --> M2
    R3 --> M3
    R4 --> M4
    M1 & M2 & M3 & M4 & M5 --> SH
    CORE -.->|"gọi qua Port (interface)"| OUT
    BOOT -.-> CORE
    BOOT -.-> OUT
    O1 --> DB
    O4 --> SMTP
    API -->|"/metrics, log JSON"| MON
```

## 3. Giải thích

1. **Frontend** gồm khung ứng dụng (`AppLayout`, router) và các *feature* theo nghiệp vụ; mọi lời gọi đi qua `apiClient` có gắn JWT.
2. **Nginx** là cửa duy nhất mở ra ngoài: phục vụ giao diện và chuyển `/api/*` vào FastAPI.
3. **Backend** chia 5 module nghiệp vụ (identity, residence, billing, reporting, audit) + `shared`. Mỗi module có 3 lớp: *inbound adapter* (API) → *lõi* (application + domain) → *outbound adapter* (CSDL, email, file).
4. **Quy tắc phụ thuộc:** lõi không phụ thuộc framework; lõi chỉ gọi **Port** (interface), còn **Adapter** cài đặt Port. Việc nối Port với Adapter làm ở một chỗ duy nhất là `bootstrap.py` (Composition Root).
5. Các module không truy vấn thẳng bảng của nhau; nếu cần dữ liệu module khác thì gọi qua Port được nối tại `bootstrap.py`.
6. **Hạ tầng:** PostgreSQL 16 lưu dữ liệu, SMTP gửi nhắc nợ, Prometheus / Loki / Grafana giám sát.

Chi tiết vì sao dự án chọn kiến trúc này: `docs/09-design-pattern/hexagonal-architecture.md`.
