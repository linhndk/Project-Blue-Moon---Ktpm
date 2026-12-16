# Link Demo & Tài khoản Demo – BlueMoon-FMS

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Môi trường chạy demo: **Docker Desktop trên Windows 11 (8 container, `docker-compose.yml`)** · Cập nhật ngày: **16/12/2026**.
> **Lưu ý:** Toàn bộ tài khoản và mật khẩu dưới đây chỉ dùng cho môi trường demo/thuyết trình cục bộ (không phải mật khẩu thật).

## 1. Địa chỉ truy cập khi chạy demo

| Dịch vụ | Đường dẫn | Ghi chú |
|---|---|---|
| **Ứng dụng Web (React SPA + Nginx)** | `http://127.0.0.1/` | Cổng chính khi thuyết trình trên máy |
| **Tài liệu API (Swagger UI – dev)** | `http://127.0.0.1/api/docs` | Kiểm tra trực tiếp 58 API (`APP_ENV=development`) |
| **Giám sát Grafana (LGTM)** | `http://127.0.0.1/grafana/` | Dashboard *BlueMoon-FMS Operations & LGTM* |

## 2. Tài khoản demo cho 3 vai trò

| Vai trò | Email đăng nhập | Mật khẩu demo | Phạm vi trình diễn |
|---|---|---|---|
| **Quản trị viên (`ADMIN`)** | `admin@bluemoon-fms.local` | `BlueMoon@Admin2026!` | Tài khoản mặc định do `app.seed` tạo; quản lý user, Casbin, nhật ký, cấu hình |
| **Tổ trưởng dân phố (`TO_TRUONG`)** | `totruong.demo@bluemoon-fms.local` | `DemoPass@123` | Căn hộ, Hộ khẩu, Nhân khẩu, **Tạm trú / Tạm vắng**, **Dashboard Tổ trưởng** |
| **Kế toán BQT (`KE_TOAN`)** | `ketoan.demo@bluemoon-fms.local` | `DemoPass@123` | Khoản thu, Đợt thu, Phiếu thu, Phương tiện/Chỉ số, **Nhắc nợ, Báo cáo & Dashboard Kế toán** |
| **Grafana Admin** | `admin` | *(đọc trong `secrets/grafana_admin_password`)* | Xem metric API/PostgreSQL (Prometheus) và JSON log (Loki) |

## 3. Lệnh bật / tắt nhanh khi thuyết trình

```bat
:: 1. Chuyển vào thư mục chạy demo (sau khi đã mở Docker Desktop)
cd /d "d:\Class Material\KTPM\BlueMoon-Demo"

:: 2. Bật lại toàn bộ 8 container (giữ nguyên dữ liệu demo đã tạo)
set COMPOSE_BAKE=false && docker compose up -d

:: 3. Kiểm tra 8 container sẵn sàng
docker compose ps

:: 4. Tắt sau khi thuyết trình xong
docker compose down
```
