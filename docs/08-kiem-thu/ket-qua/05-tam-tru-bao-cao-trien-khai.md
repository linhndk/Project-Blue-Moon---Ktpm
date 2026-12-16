# Kết quả chạy kiểm thử – Phần 5: Tạm trú/vắng, Báo cáo, Nhắc nợ & Triển khai

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Ngày chạy: **16/12/2026**
> Mã nguồn chạy: **bản sao đầy đủ repo tham khảo `oneshot1080/BlueMoon-FMS` (`958ef52`)** trên Docker Desktop (8 container `docker compose up -d --build`) và `uv` (Python 3.12.15, pytest 9.2.0).

## 1. Tổng hợp trạng thái kiểm thử

| Loại | File test case | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-05-tam-tru-bao-cao-trien-khai.md` | 14 | 11 | 11 | 0 | 3 |
| Giao diện | `ui-testcases-05-tam-tru-bao-cao-trien-khai.md` | 16 | 5 | 5 | 0 | 11 |
| Tích hợp | `integration-testcases-05-tam-tru-bao-cao-trien-khai.md` | 4 | 0 | – | – | 4 |
| **Tổng** | | **34** | **16** | **16** | **0** | **18** |

## 2. Kết quả chạy test tự động (`pytest`)

| Lệnh đã chạy | Kết quả thật | Phạm vi Phần 5 |
|---|---|---|
| `.venv\Scripts\pytest tests\unit\test_residence_sprint2.py tests\unit\test_reporting_and_excel_imports.py -v` | **`6 passed in 3.63s`** | `test_temp_residence_rules_and_demographics` (`FT-N5-01`..`05`), `test_outbox_reminder_policy_and_email_template` (`FT-N5-08`..`10`), `test_excel_and_pdf_exporters` (`FT-N5-11`..`12`) |
| `uv run pytest tests/unit -v` | **`31 passed, 1 warning in 13.79s`** | Bao gồm thêm `test_exporters_neutralize_formula_injection_and_escape_pdf_xml` (`FT-N5-13`) |

![Kết quả chạy pytest unit test phần 5](images/05-pytest-unit.png)

## 3. Kết quả chạy thử giao diện & hạ tầng thực tế (16/12/2026)

* **Hạ tầng Docker (`docker compose ps`):** 8/8 container chạy ổn định (`bluemoon_api`, `bluemoon_db`, `bluemoon_nginx` ở trạng thái `healthy`; `bluemoon_grafana`, `bluemoon_loki`, `bluemoon_prometheus`, `bluemoon_promtail`, `bluemoon_pg_exporter` ở trạng thái `Up`).
* **Các ca giao diện đã bấm thử và Đạt (`5/16`):**
  * `UI-N5-01`, `UI-N5-07`, `UI-N5-10`: mở trang Tạm trú/Tạm vắng (`Tester 1 – Tổ trưởng dân phố`), tạo thành công hồ sơ **Tạm trú** (`B-0501`, `Khách`) và **Tạm vắng** (`B-0501`, `Phạm Minh Tuấn`).
  * `UI-N5-12`: Dashboard Tổ trưởng hiển thị đủ 4 KPI và 3 khối thống kê cư dân.
  * `UI-N5-13`: Dashboard Kế toán (`Tester 2 – Kế toán BQT`) hiển thị đúng `200.000 VNĐ` và 2 bảng công nợ theo đợt / theo hộ.
* **Grafana Giám sát (`/grafana/`):** Dashboard *BlueMoon-FMS Operations & LGTM* hiển thị đầy đủ Request Rate, Latency p95, PostgreSQL Active Connections và JSON logs từ Loki.

### Ảnh chụp minh chứng thực tế

![Trang Quản lý Tạm trú và Tạm vắng](images/05-tam-tru-tam-vang.png)

![Dashboard Tổ trưởng dân phố](images/05-dashboard-to-truong.png)

![Dashboard Kế toán BQT](images/05-dashboard-ke-toan.png)

![Dashboard Grafana Operations & LGTM](images/05-grafana-lgtm.png)

## 4. Các ca chưa chạy
* **Chức năng (`3` ca):** `FT-N5-06`, `FT-N5-07` (kiểm thử trực tiếp qua API tạo tạm trú dài hạn & kết thúc tạm vắng) và `FT-N5-14` (thuộc `test_sprint4_e2e.py`).
* **Tích hợp (`4` ca):** `IT-N5-01`..`IT-N5-04` chưa chạy tự động `test_sprint4_e2e.py` (cần cấu hình `BLUEMOON_INTEGRATION_DB_URL` trỏ vào PostgreSQL test).
* **Giao diện (`11` ca còn lại):** các ca lọc, tìm kiếm, gia hạn/kết thúc, cảnh báo lỗi, phân quyền chặn role trái phép và xuất file báo cáo trên trình duyệt.
