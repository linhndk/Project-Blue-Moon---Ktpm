# Ghi chú đọc hiểu – Phần 5: Tạm trú/Tạm vắng, Báo cáo, Nhắc nợ, Dashboard & Triển khai

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`)
> Phạm vi: 32 file – tạm trú/tạm vắng (`UC06`), thống kê dân cư (`UC15`), module `reporting` (`UC13`, `UC14`, `UC16`), trang `dashboard`, hạ tầng Docker/Nginx/LGTM/Backup-Restore (`docker-compose.yml`, `infra/`, `scripts/`), kiểm thử `test_sprint4_e2e.py`, tài liệu `D01`.

---

## 1. Backend Tạm trú / Tạm vắng & Thống kê dân cư (`temp_residence.py`, `temp_residence_router.py`)

**Trả lời câu hỏi:** *Đăng ký / gia hạn tạm trú, tạm vắng gồm những thông tin gì?*

1. **Đăng ký mới (`POST /api/v1/tam-tru-vang`):**
   - Trường chung bắt buộc: `loai` (`TAM_TRU` hoặc `TAM_VANG`), `tu_ngay`, `den_ngay` (kiểm tra `den_ngay >= tu_ngay` qua `validate_temp_residence_dates`), tùy chọn `ly_do`.
   - **Nếu là `TAM_TRU` (khách / người thuê):** bắt buộc `can_ho_id`, `ho_ten_khach` (≥ 2 ký tự); tùy chọn `so_cccd_khach` (đủ 12 chữ số, mã hóa AES-256-GCM + lưu `last4` giống `NHAN_KHAU`). Nếu đánh dấu `create_nhan_khau = true` (người thuê dài hạn), bắt buộc nhập thêm `ngay_sinh_khach` và `gioi_tinh_khach` để tạo luôn một bản ghi `NHAN_KHAU` có `trang_thai = 'TAM_TRU'` gắn vào hộ khẩu hiệu lực của căn hộ đó (giúp thống kê dân cư `UC15` đầy đủ độ tuổi/giới tính).
   - **Nếu là `TAM_VANG` (cư dân đi vắng):** bắt buộc `nhan_khau_id` đang ở trạng thái `THUONG_TRU` hoặc `TAM_TRU`; hệ thống tự lấy `can_ho_id`, họ tên, CCCD mã hóa từ nhân khẩu đó và chuyển trạng thái nhân khẩu sang `TAM_VANG` trong cùng một transaction.
2. **Gia hạn / kết thúc (`PATCH /api/v1/tam-tru-vang/{record_id}`):**
   - Cho phép truyền `den_ngay` mới (chỉ gia hạn được khi hồ sơ đang `HIEU_LUC` và `den_ngay >= tu_ngay`, kiểm tra qua `validate_temp_extension`), `ly_do`, hoặc `trang_thai` (`HIEU_LUC`, `HET_HAN`, `DA_HUY`).
   - Khi kết thúc hoặc hủy hồ sơ `TAM_VANG` (`HET_HAN`/`DA_HUY`), `_restore_linked_resident_if_closing` tự động khôi phục trạng thái nhân khẩu liên kết về `THUONG_TRU`.
3. **Tra cứu & Thống kê (`GET /api/v1/tam-tru-vang`, `GET /api/v1/thong-ke/dan-cu`):**
   - Tra cứu phân trang hỗ trợ tìm theo từ khóa `q`, lọc `loai`, `trang_thai`, và `expiring_days` (0–90 ngày); chỉ `TO_TRUONG` được giải mã đủ 12 số CCCD khách, các vai trò khác nhận chuỗi che `********1234`.
   - `get_demographics_stats` tổng hợp dân cư theo trạng thái, giới tính, 4 nhóm tuổi (`0-5`, `6-17`, `18-59`, `60+`), số căn hộ đang ở, hộ khẩu hiệu lực, hồ sơ tạm trú/tạm vắng hiệu lực và hồ sơ sắp hết hạn trong 7 ngày.

---

## 2. Giao diện Tạm trú / Tạm vắng (`TempResidencePage.tsx`, `TempResidenceModals.tsx`, `useTempResidenceData.ts`)

**Trả lời câu hỏi:** *Mô tả màn hình tạm trú / tạm vắng.*

- **Trang chính (`TempResidencePage.tsx`):**
  - Tiêu đề *"Quản lý Tạm trú & Tạm vắng"* kèm nút **Đăng ký mới**.
  - Thanh tìm kiếm & bộ lọc: ô tìm theo tên khách, căn hộ hoặc 4 số cuối CCCD; bộ lọc **Loại hồ sơ** (`Tạm trú` / `Tạm vắng`); bộ lọc **Trạng thái** (`Hiệu lực` / `Hết hạn` / `Đã hủy`); công tắc **Sắp hết hạn (≤ 7 ngày)** (`expiring_days=7`).
  - Bảng dữ liệu (10 dòng/trang) gồm 8 cột: **Loại** (Tag xanh `Tạm trú` / cam `Tạm vắng`), **Căn hộ**, **Họ tên**, **CCCD**, **Thời hạn** (`dd/MM/yyyy – dd/MM/yyyy`), **Lý do**, **Trạng thái**, và **Thao tác** (khi đang `Hiệu lực` hiện 2 nút: **Gia hạn** và **Kết thúc** kèm hộp thoại xác nhận `Popconfirm`).
- **Hộp thoại (`TempResidenceModals.tsx`):**
  - **Modal Đăng ký Tạm trú / Tạm vắng:** chọn radio `TAM_TRU` hoặc `TAM_VANG`. Nếu chọn `TAM_TRU` hiện ô chọn Căn hộ, Họ tên, CCCD 12 số, checkbox *"Người thuê dài hạn (tính vào danh sách nhân khẩu cư trú)"* (tick vào sẽ mở thêm ô Ngày sinh & Giới tính). Nếu chọn `TAM_VANG` hiện danh sách cư dân `THUONG_TRU`. Cả hai đều có `RangePicker` *Từ ngày – Đến ngày* (`DD/MM/YYYY`) và ô *Lý do*.
  - **Modal Gia hạn hồ sơ:** điền sẵn *Đến ngày mới* và *Lý do cập nhật*, gọi `PATCH /tam-tru-vang/{id}`.
- **Hook dữ liệu (`useTempResidenceData.ts`):** dùng TanStack Query (`useQuery` lấy danh sách `/tam-tru-vang`, danh sách `/can-ho`, cư dân `/nhan-khau?trang_thai=THUONG_TRU`) và `useMutation` (`createMut`, `updateMut`), khi thành công tự làm mới cả cache `tam-tru-vang`, `nhan-khau` và `resident-demographics`.

---

## 3. Domain & Use case Thống kê, Báo cáo & Nhắc nợ (`reporting/domain/`, `reporting/application/`)

**Trả lời câu hỏi:** *Nhắc nợ qua email hoạt động thế nào (outbox, tối đa bao nhiêu thư/ngày)?*

1. **Nguyên tắc Outbox trên PostgreSQL (`LICH_SU_NHAC_NO`):**
   - Không dùng hàng đợi rời như Redis/Celery. Khi Kế toán bấm gửi nhắc nợ cho một đợt thu (`queue_debt_reminders`), hệ thống kiểm tra quy tắc **BR08** trong `build_reminder_outbox_plan`:
     - Chặn đợt đã khóa sổ (`DA_KHOA` → `ConflictError`).
     - Chỉ lấy các hộ có tổng công nợ còn lại `> 0`.
     - Nếu hộ chưa có `email_lien_he` của chủ hộ → vẫn ghi 1 dòng vào `LICH_SU_NHAC_NO` với `trang_thai = 'KHONG_CO_EMAIL'` để lưu vết, không xếp lịch gửi.
     - Nếu có email và còn hạn mức → ghi dòng `LICH_SU_NHAC_NO` với `trang_thai = 'DANG_CHO'` và nhật ký kiểm toán `REMIND` **trong cùng 1 ACID transaction** (`self._uow.commit()`).
2. **Hạn mức & giới hạn tốc độ (Quota & Rate-limit):**
   - **Tối đa `300` thư/ngày** (`ReportingConfig.daily_quota = 300`, có thể chỉnh qua `CAU_HINH_HE_THONG` khóa `smtp_daily_quota`): trước khi xếp lịch, `count_sent_since(24h trước)` đếm số bản ghi `DANG_CHO` và `THANH_CONG` trong 24 giờ qua; hết quota thì dừng xếp thêm.
   - **Gửi nền sau khi commit (`process_outbox_jobs`):** chạy qua FastAPI `BackgroundTasks` với tốc độ mặc định **`2` thư/giây** (`rate_limit_per_sec = 2`, tức `await asyncio.sleep(0.5)` giữa các thư). Gửi thành công qua `EmailSenderPort` thì mở UoW mới cập nhật `THANH_CONG`, lỗi SMTP thì cập nhật `LOI_GUI`.
3. **Các phần còn lại trong domain/application:**
   - `exporters.py`: định nghĩa `BillingReportRow`, `ResidentReportRow` và hàm `safe_excel_text` thêm dấu `'` ở đầu ô bắt đầu bằng `= + - @ \t \r` để chống chèn công thức Excel (CWE-1236).
   - `ports.py`: định nghĩa 5 Port (`BillingStatsQueryPort`, `ReminderPeriodQueryPort`, `ReminderOutboxPort`, `EmailSenderPort`, `DocumentExporterPort`).

---

## 4. API Báo cáo, Xuất Excel/PDF & Adapter SMTP/PostgreSQL (`reporting/adapters/`)

**Trả lời câu hỏi:** *Liệt kê API thống kê và báo cáo. Báo cáo Excel/PDF có những cột nào?*

1. **Danh sách API phần thống kê, nhắc nợ và báo cáo (tiền tố `/api/v1`):**
   - `GET /thong-ke/thu-phi` (`?dot_thu_id=...`): thống kê tổng phải thu, đã thu, còn lại, tỷ lệ thu `%`, bảng theo đợt (`by_period`) và top 10 hộ nợ nhiều nhất (`top_debtors`).
   - `POST /dot-thu/{dot_thu_id}/nhac-no`: kích hoạt xếp lịch gửi email nhắc nợ Outbox và chạy `BackgroundTasks`.
   - `GET /dot-thu/{dot_thu_id}/nhac-no`: xem lịch sử gửi email nhắc nợ của đợt (`DANG_CHO`, `THANH_CONG`, `LOI_GUI`, `KHONG_CO_EMAIL`).
   - `GET /bao-cao/thu-phi.xlsx` (`?dot_thu_id=...`): xuất báo cáo thu phí & công nợ ra Excel (`openpyxl`).
   - `GET /bao-cao/thu-phi.pdf` (`?dot_thu_id=...`): xuất báo cáo thu phí & công nợ ra PDF (`ReportLab`).
   - `GET /bao-cao/dan-cu.xlsx`: xuất danh sách nhân khẩu toàn chung cư ra Excel (dùng cho Tổ trưởng, Kế toán bị PyCasbin chặn 403).
   - *(Ngoài ra `GET /thong-ke/dan-cu` nằm ở `residence/adapters/inbound/temp_residence_router.py`.)*

2. **Các cột trong từng loại báo cáo:**
   - **Báo cáo Thu phí Excel (`/bao-cao/thu-phi.xlsx`) – 8 cột:** `Đợt thu`, `Căn hộ`, `Mã hộ khẩu`, `Khoản thu`, `Phải nộp (VNĐ)`, `Đã nộp (VNĐ)`, `Còn lại (VNĐ)`, `Trạng thái` (cuối bảng có dòng `TỔNG CỘNG`).
   - **Báo cáo Thu phí PDF (`/bao-cao/thu-phi.pdf`) – 7 cột:** `Đợt thu`, `Căn hộ`, `Khoản thu`, `Phải nộp`, `Đã nộp`, `Còn lại`, `Trạng thái` (cuối bảng có dòng `TỔNG CỘNG`, dùng font Unicode DejaVuSans/LiberationSans/NotoSans nếu có trên hệ thống).
   - **Báo cáo Dân cư Excel (`/bao-cao/dan-cu.xlsx`) – 8 cột:** `Căn hộ`, `Mã hộ`, `Họ tên`, `Ngày sinh`, `Giới tính`, `Quan hệ`, `Trạng thái`, `CCCD (che)` (dạng `********1234`, không giải mã số thật).

3. **Adapter hạ tầng:**
   - `models.py`: ánh xạ bảng `LICH_SU_NHAC_NO` với `CHECK (trang_thai IN ('DANG_CHO', 'THANH_CONG', 'LOI_GUI', 'KHONG_CO_EMAIL'))`.
   - `pg_repos.py`: `PostgresReportingQuery` truy vấn tổng hợp công nợ, dân cư và danh sách hộ nợ; `PostgresReminderOutboxRepository` đếm/tạo/cập nhật trạng thái outbox.
   - `smtp_adapter.py`: `SmtpMailAdapter` gửi email bất đồng bộ bằng `aiosmtplib` (tự bật `start_tls` khi cổng `587`, lấy mật khẩu SMTP từ Docker Secrets).

---

## 5. Trang Tổng quan / Dashboard (`DashboardPage.tsx`, `useDashboardData.ts`)

**Trả lời câu hỏi:** *Dashboard hiển thị gì cho từng vai trò?*

`DashboardPage.tsx` chia bố cục KPI và bảng thống kê riêng theo 3 vai trò (gọi API qua `useDashboardData.ts` chỉ khi đúng vai trò nhờ cờ `enabled`):

1. **Quản trị viên (`ADMIN`):**
   - 3 thẻ KPI: **Tổng tài khoản nội bộ**, **Tài khoản đang hoạt động** (gọi `GET /admin/users`), **Nhật ký hoạt động ghi nhận** (gọi `GET /admin/audit-logs`).
   - Nút **Mở trang Quản trị Hệ thống** dẫn sang `/quan-tri`.
2. **Tổ trưởng dân phố (`TO_TRUONG`):**
   - Gọi `GET /thong-ke/dan-cu`.
   - 4 thẻ KPI: **Hộ khẩu hiệu lực** (`active_households / total_apartments căn`), **Nhân khẩu đang cư trú** (`active_total`), **Tạm trú / Tạm vắng hiệu lực**, **Hồ sơ sắp hết hạn (≤ 7 ngày)** (`expiring_soon_temp`).
   - 3 khối phân rã chi tiết: **Theo trạng thái cư trú**, **Theo giới tính (đang cư trú)**, và **Theo nhóm độ tuổi (đang cư trú)** (`0-5`, `6-17`, `18-59`, `60+`).
3. **Kế toán (`KE_TOAN`):**
   - Gọi `GET /thong-ke/thu-phi`.
   - 4 thẻ KPI: **Tổng phải thu (toàn kỳ)**, **Tổng đã thu**, **Công nợ còn lại** (định dạng `formatVND`), **Tỷ lệ thu hoàn thành** (`collection_rate_pct%`).
   - 2 bảng chi tiết: **Tình hình thu phí theo Đợt** (Đợt thu, Phải thu, Đã thu, Còn lại) và **Hộ còn nợ nhiều nhất** (Căn hộ, Còn nợ).
4. **Cảnh báo chung:** mọi vai trò đều kiểm tra `GET /health`; nếu mất kết nối máy chủ thì hiện `Alert` cảnh báo.

---

## 6. Triển khai Docker Compose & Nginx (`docker-compose.yml`, `infra/nginx/`)

**Trả lời câu hỏi:** *Hệ thống gồm 8 container nào, mỗi cái làm gì? nginx để làm gì?*

1. **8 container trong `docker-compose.yml`** (tổng giới hạn RAM ~2,6 GB, chia 3 mạng Docker `edge_net`, `internal_net`, `data_net` với `data_net` cô lập `internal: true`):
   1. `bluemoon_nginx` (`128m`, mạng `edge_net` + `internal_net`): reverse proxy và phục vụ giao diện React SPA đã build, là container **duy nhất** mở cổng ra ngoài (`80:8080`, `443:8443`).
   2. `bluemoon_api` (`640m`, mạng `internal_net` + `data_net`): backend FastAPI chạy từ `backend/Dockerfile`, đọc 5 Docker Secrets (`/run/secrets/*`), `read_only: true`, `cap_drop: ALL`.
   3. `bluemoon_db` (`768m`, mạng `data_net` cô lập): PostgreSQL 16 Alpine lưu dữ liệu vào volume `pg_data`, đọc `POSTGRES_PASSWORD_FILE`.
   4. `bluemoon_loki` (`384m`, mạng `internal_net`): lưu trữ log tập trung (giữ log `720h` = 30 ngày).
   5. `bluemoon_promtail` (`64m`, mạng `internal_net`): thu thập log từ Docker socket của `bluemoon_api` và `bluemoon_nginx` đẩy vào Loki.
   6. `bluemoon_prometheus` (`320m`, mạng `internal_net`): thu thập metric từ API và PostgreSQL mỗi 15 giây (lưu `15d`).
   7. `bluemoon_pg_exporter` (`48m`, mạng `internal_net` + `data_net`): xuất chỉ số kết nối/trạng thái của PostgreSQL sang định dạng Prometheus (`:9187`).
   8. `bluemoon_grafana` (`256m`, mạng `internal_net`): hiển thị dashboard giám sát & cảnh báo qua `/grafana/`.

2. **Vai trò của `nginx` (`infra/nginx/Dockerfile`, `infra/nginx/nginx.conf`):**
   - **Build & phục vụ tĩnh SPA:** build frontend React (`npm run build` ở stage `node:22-alpine`) rồi copy vào `nginxinc/nginx-unprivileged:1.31-alpine` (chạy non-root UID 101, port 8080/8443), fallback `try_files $uri $uri/ /index.html` cho React Router.
   - **Reverse Proxy:** điều hướng `/api/` sang `http://api:8000` (giới hạn upload `client_max_body_size 15m`), `/grafana/` và WebSocket `/grafana/api/live/ws` sang `http://grafana:3000` (chặn `/grafana/metrics` trả `403`).
   - **Bảo mật & chống brute-force:** giới hạn tốc độ đăng nhập `login_limit` (`10r/m`, `burst=5`), chèn các security header (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) và tắt `server_tokens`.

---

## 7. Giám sát Hệ thống LGTM (`infra/prometheus/`, `infra/loki/`, `infra/promtail/`, `infra/grafana/`)

**Trả lời câu hỏi:** *Giám sát hệ thống là gì? Grafana hiển thị những gì?*

1. **Giám sát hệ thống (Observability – stack LGTM) là gì?**
   - Là việc thu thập liên tục **chỉ số hiệu năng (Metrics)** từ Prometheus + `postgres_exporter` (15 giây/lần, lưu 15 ngày) và **nhật ký hoạt động (Logs)** từ Promtail + Loki (chỉ giữ log của `bluemoon_api` và `bluemoon_nginx`, lưu 30 ngày / `720h`) để phát hiện sự cố sớm, đo độ trễ và cảnh báo tự động mà không phải truy cập thủ công vào từng container.
   - Cảnh báo dùng **Grafana Unified Alerting** (`alerting.yml`, kiểm tra mỗi 30 giây, `for: 1m`) gửi webhook sang **Discord** (`Discord Ops Alert`) với 2 luật SLA:
     - `BlueMoon API Target Down`: `min(up{job="bluemoon_api"}) < 1` (API `/metrics` ngừng phản hồi ≥ 1 phút).
     - `High HTTP 5xx Error Rate`: tốc độ lỗi `5xx` > `0.05` req/s trong 5 phút.

2. **Grafana hiển thị những gì (`bluemoon_ops.json` – dashboard *"BlueMoon-FMS Operations & LGTM"*, làm mới 15 giây)?**
   - Panel 1 (**API Request Rate**): số request/giây chia theo HTTP `status` (`bluemoon_http_requests_total`).
   - Panel 2 (**API Latency p95**): độ trễ phân vị thứ 95 theo giây (`bluemoon_http_request_duration_seconds_bucket`).
   - Panel 3 (**PostgreSQL Active Connections**): số kết nối đang hoạt động vào CSDL `bluemoon_fms` (`pg_stat_activity_count`).
   - Panel 4 (**API Structured JSON Logs**): luồng log JSON từ Loki của container `bluemoon_api` (đã qua bộ lọc che PII/CCCD/JWT).

---

## 8. Scripts Secrets, Sao lưu & Phục hồi (`scripts/init_dev_secrets.sh`, `backup_db.sh`, `restore_db.sh`)

**Trả lời câu hỏi:** *Sao lưu chạy lúc nào, giữ bao nhiêu bản? Phục hồi làm thế nào?*

1. **Tạo Secrets (`scripts/init_dev_secrets.sh`):**
   - Khởi tạo thư mục `./secrets` (`chmod 700`), sinh 6 tệp bí mật (`chmod 600`, không commit lên Git): `cccd_enc_key`, `cccd_hmac_key`, `jwt_secret` (32 byte random base64), `db_password`, `grafana_admin_password` (24 ký tự ngẫu nhiên), và `smtp_password`.
2. **Sao lưu (`scripts/backup_db.sh`):**
   - **Thời gian chạy:** thiết kế chạy tự động qua `cron` lúc **02:00 hằng ngày** trên VPS Production (`NFR06`).
   - **Quy trình:** dùng `docker exec bluemoon_db pg_dump -Fc` → nén `gzip -9` → mã hóa bất đối xứng bằng `age -r "$AGE_RECIPIENT"` thành tệp `bluemoon_YYYYMMDD_HHMMSS.dump.gz.age` (`chmod 600`).
   - **Lưu trữ:** giữ các bản trong **`30` ngày** (`BACKUP_RETENTION_DAYS=30`); các tệp cũ hơn 30 ngày tự động bị xóa bằng `find ... -mtime +30 -delete`.
3. **Phục hồi (`scripts/restore_db.sh`):**
   - Truyền đường dẫn tệp `.dump.gz.age` và private key `AGE_IDENTITY`.
   - Quy trình 3 bước:
     1. Giải mã `age -d -i "$AGE_IDENTITY"` → giải nén `gzip -dc` → chạy `pg_restore --clean --if-exists --no-owner --no-privileges` vào container `bluemoon_db`.
     2. Kiểm tra số lượng bảng trong schema `public` phải `>= 20` (19 bảng nghiệp vụ + `alembic_version`, hoặc `CAU_HINH_HE_THONG`).
     3. Truy vấn kiểm tra nhanh số bản ghi trong `"TAI_KHOAN"` và `"CASBIN_RULE"`.

---

## 9. Kiểm thử tích hợp luồng Sprint 4 (`backend/tests/integration/test_sprint4_e2e.py`)

**Trả lời câu hỏi:** *Test này đi qua những bước nào?*

Hàm `test_sprint4_vehicles_meters_outbox_stats_and_exports_e2e` chạy với PostgreSQL 16 thật (khi có `BLUEMOON_INTEGRATION_DB_URL`), tự `alembic downgrade base && upgrade head` + `seed_session`, rồi đi qua **6 bước nghiệp vụ liên thông**:

0. **Chuẩn bị:** đăng nhập `ADMIN`, tạo 2 tài khoản `TO_TRUONG` (`tt4`) và `KE_TOAN` (`kt4`); `TO_TRUONG` tạo 2 căn hộ `A-1205` (80 m², chủ hộ có email `bao@example.local`) và `A-1206` (60 m², chủ hộ không có email).
1. **UC11 – Phương tiện:** `KE_TOAN` đăng ký 1 xe máy thủ công, import `02_PhuongTien.xlsx` (thêm 1 xe máy + 1 ô tô cho `A-1205`), rồi hủy chiếc xe đăng ký thủ công đầu tiên.
2. **UC12 – Chỉ số điện/nước:** tải mẫu Excel `/chi-so/template`, import vào hệ thống (`3` dòng), sau đó cập nhật chỉ số điện `A-1205` kỳ `2026-11` (`1200 → 1320`, tiêu thụ `120` kWh).
3. **Tính phí đợt thu:** tạo khoản thu gửi xe (`THEO_XE`: xe máy 100.000, ô tô 1.200.000) và tiền điện bậc thang (`THEO_CHI_SO`), mở đợt thu `2026-11`; kiểm tra tổng nợ `HK-A-1205` = `1.300.000 + 240.000 = 1.540.000` VNĐ.
4. **UC20 – Công nợ tồn đầu kỳ:** import tệp `03_CongNo_TonDauKy.xlsx` (`dry_run=false`).
5. **UC13 – Nhắc nợ Outbox:** gắn `_RecordingEmailSender` giả lập SMTP, gọi `POST /dot-thu/{id}/nhac-no` → kiểm tra `queued = 1`, `skipped_no_email = 0` (`A-1206` không phát sinh nợ), và `GET /dot-thu/{id}/nhac-no` trả trạng thái `THANH_CONG`.
6. **UC14 & UC16 – Thống kê & Xuất báo cáo:** gọi `GET /thong-ke/thu-phi` (`total_due == 1.540.000 + 450.000`), xuất `/bao-cao/thu-phi.xlsx`, `/bao-cao/thu-phi.pdf` (kiểm tra header `%PDF-`), `/bao-cao/dan-cu.xlsx` (tài khoản `TO_TRUONG` thành công `200`, tài khoản `KE_TOAN` bị chặn `403` đúng phân tách nhiệm vụ SoD).

---

## 10. Tóm tắt tài liệu `D01_Thong_tin_chung_du_an.docx` (v1.2)

**Trả lời câu hỏi:** *Tóm tắt D01: mục tiêu, phạm vi, các bên liên quan, rủi ro.*

1. **Mục tiêu (`MT1`–`MT5`):**
   - `MT1`: Số hóa 100% hộ cư trú và công nợ tồn đầu kỳ trước Go-live.
   - `MT2`: Tự động tính công nợ, phân bổ nộp tiền sai lệch `0 VNĐ`; tạo đợt thu cho 500 hộ trong `<= 60 giây`.
   - `MT3`: Minh bạch tài chính, tra cứu công nợ `<= 2 giây`, lưu nhật ký `NHAT_KY_TRUY_CAP` không thể sửa xóa.
   - `MT4`: Giám sát thời gian thực qua Grafana (`/grafana/`), cảnh báo sự cố Discord `<= 1 phút`, sao lưu mã hóa hằng ngày.
   - `MT5`: Hoàn thành đúng lộ trình 14 tuần (`21/09/2026 – 27/12/2026`) bàn giao `v1.0.0`.
2. **Phạm vi (v1.0):**
   - **Trong phạm vi:** Web nội bộ cho Ban Quản trị (`ADMIN`), Tổ trưởng dân phố (`TO_TRUONG`) và Kế toán (`KE_TOAN`), gồm quản lý căn hộ/hộ khẩu/nhân khẩu/tạm trú-vắng, khoản thu & đợt thu gộp (snapshot đơn giá), phiếu thu nhiều lần & hủy phiếu, thu hộ điện/nước/Internet từ Excel, nhắc nợ email tự động, thống kê & xuất Excel/PDF, audit log; triển khai Modular Hexagonal Monolith + PostgreSQL 16 + React 18 + Docker/Nginx/LGTM.
   - **Ngoài phạm vi v1.0:** cổng thanh toán online (VietQR/VNPay), app/cổng tự tra cứu cho cư dân, phát hành hóa đơn điện tử thuế, tài khoản đăng nhập trực tiếp cho BQL vận hành.
3. **Các bên liên quan chính:**
   - **Ban quản trị chung cư (BQT):** nhà tài trợ / Product Owner, phê duyệt phạm vi, chi phí hạ tầng và nghiệm thu.
   - **Tổ trưởng, tổ phó dân phố:** sử dụng phân hệ hộ khẩu, nhân khẩu, tạm trú/tạm vắng.
   - **Kế toán, thủ quỹ BQT:** sử dụng phân hệ khoản thu, đợt thu, phiếu thu, nhắc nợ, báo cáo.
   - **Ban quản lý vận hành (BQL):** cung cấp file Excel danh sách căn hộ, phương tiện, chỉ số điện/nước.
   - **Cư dân**, **Công an phường** (nhận thống kê tạm trú/vắng gián tiếp), **Nhóm phát triển (5 thành viên)** và **Giảng viên hướng dẫn**.
4. **Rủi ro & hướng xử lý chính:**
   - Dữ liệu giấy/Excel cũ thiếu CCCD hoặc lệch công nợ tồn đầu kỳ → chuẩn hóa mẫu Excel và bắt buộc BQT chốt số dư trước Go-live.
   - Quá tải công nghệ (Over-engineering) → giữ kiến trúc gọn ở Sprint 0 (Outbox PostgreSQL, không Redis/Celery/Vault).
   - Thay đổi nghiệp vụ giữa chừng & thành viên bận lịch thi → Scrum 2 tuần/sprint, mỗi story `<= 5 SP`.
   - Rủi ro lộ PII (CCCD, email theo NĐ 13/2023/NĐ-CP) → PyCasbin, AES-256-GCM + HMAC-SHA256, Docker Secrets, fail-safe masking, TLS 1.3, Log Scrubber và sao lưu mã hóa.

---

## 11. Tổng kết phần Tạm trú/vắng, Báo cáo & Triển khai

**Phần của em gồm (32 file):**
- **Tạm trú/Tạm vắng (`UC06`, `UC15` – 5 file):** `temp_residence.py`, `temp_residence_router.py` (4 API) và 3 file giao diện `TempResidencePage.tsx`, `TempResidenceModals.tsx`, `useTempResidenceData.ts`; dùng bảng `TAM_TRU_TAM_VANG` (liên kết `NHAN_KHAU`, `CAN_HO`).
- **Báo cáo, Thống kê & Nhắc nợ (`UC13`, `UC14`, `UC16` – 12 file):** toàn bộ module `reporting/` (domain `entities.py`, `exporters.py`, `outbox_policy.py`; application `ports.py`, `use_cases.py`; adapters `router.py`, `models.py`, `pg_repos.py`, `smtp_adapter.py`, `document_exporters.py`) + 2 file `DashboardPage.tsx`, `useDashboardData.ts`; dùng bảng `LICH_SU_NHAC_NO`.
- **Hạ tầng Triển khai & Giám sát (13 file):** `docker-compose.yml` (8 container, 3 mạng, 6 secrets), `infra/nginx/*`, stack LGTM (`infra/loki/`, `infra/promtail/`, `infra/prometheus/`, `infra/grafana/`), 3 script (`init_dev_secrets.sh`, `backup_db.sh`, `restore_db.sh`).
- **Kiểm thử & Tài liệu (2 file):** `backend/tests/integration/test_sprint4_e2e.py` và `docs/D01_Thong_tin_chung_du_an.docx`.

**Luồng chính:**
1. **Tạm trú/vắng:** Tổ trưởng đăng ký khách tạm trú (có thể đồng thời tạo nhân khẩu `TAM_TRU` cho người thuê dài hạn) hoặc cư dân tạm vắng (tự đổi trạng thái `NHAN_KHAU` sang `TAM_VANG` và tự khôi phục `THUONG_TRU` khi kết thúc/hủy).
2. **Nhắc nợ & Báo cáo:** Kế toán kích hoạt nhắc nợ → kiểm tra đợt chưa khóa (`BR08`) & hạn mức 300 thư/ngày → ghi `LICH_SU_NHAC_NO` (`DANG_CHO`) + audit trong 1 transaction → `BackgroundTasks` gửi qua SMTP với rate-limit 2 thư/giây và cập nhật `THANH_CONG`/`LOI_GUI`. Thống kê & xuất báo cáo Excel/PDF đọc dữ liệu tổng hợp qua Port, áp dụng `safe_excel_text` chống chèn công thức và che CCCD.
3. **Triển khai & Vận hành:** `nginx` làm cổng vào duy nhất điều hướng `/` (React SPA), `/api/` (FastAPI), `/grafana/` (Dashboard + Discord Alerting), CSDL `db` nằm hoàn toàn trong mạng `data_net` cô lập và được sao lưu mã hóa `age` lúc 02:00 hằng ngày.

**3 điều học được:**
1. **Outbox Pattern trên CSDL quan hệ thay thế tốt hàng đợi phức tạp:** Ghi trạng thái `DANG_CHO` vào `LICH_SU_NHAC_NO` cùng transaction với nghiệp vụ rồi gửi nền qua `BackgroundTasks` giúp hệ thống vừa không mất dấu gửi thư vừa giữ hạ tầng gọn nhẹ (không cần Redis/Celery).
2. **An toàn vận hành đi từ thiết kế mạng và tệp xuất:** Cô lập PostgreSQL trong `data_net` (`internal: true`), chạy Nginx/API non-root `read_only`, đọc mật khẩu từ `/run/secrets/*`, mã hóa backup bằng `age` và khử công thức Excel (`safe_excel_text`) tạo nhiều lớp phòng thủ thực tế.
3. **Observability đồng bộ giữa Metrics và Logs:** Prometheus đo tốc độ/độ trễ/kết nối DB, Loki gom JSON log đã che PII, Grafana gom cả hai để vừa theo dõi dashboard thời gian thực vừa bắn cảnh báo Discord ngay khi dịch vụ gặp lỗi.
