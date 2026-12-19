# Báo cáo lỗi BlueMoon-FMS

| Mã | Triệu chứng và ảnh hưởng | Cách xác minh | Trạng thái |
|---|---|---|---|
| BUG-N4-01 | Bản repo nhóm trước khi sửa thiếu `billing/adapters/outbound/pg_repos.py`. Composition root tải module này nên ứng dụng và các bài test import ứng dụng có thể dừng ngay khi khởi tạo. | So sánh cây Git trước và sau commit `1a2b155`. Kiểm tra module có thể import và chạy test API. | Đã khôi phục trong `1a2b155`, merge ở `41ca73e`. |
| BUG-N4-02 | Hai script kiểm tra kiến trúc nằm ở thư mục gốc, trong khi CI và bài test kiến trúc chạy dưới `backend/`. Job có thể báo thiếu script hoặc không import được. | Trên bản gốc, đối chiếu `.github/workflows/ci.yml` và `tests/unit/test_architecture_boundaries.py` với cây thư mục. Sau khi di chuyển chạy lại checker từ `backend/`. | Đã chuyển vào `backend/scripts/`. |
| BUG-N4-03 | `test_sprint4_e2e.py` đọc mẫu xe và nợ đầu kỳ từ `templates/migration/`, nhưng bản gốc đặt các tệp tại `templates/`. Khi test đi tới bước đọc mẫu có thể gặp `FileNotFoundError`. | So sánh các đường dẫn tham chiếu trong hai bước import với cây Git gốc. Chạy Sprint 4 trên PostgreSQL test sau khi sửa. | Đã chuyển cả ba tệp mẫu. Xem kết quả thực chạy ở [Phần 4](ket-qua/04-xe-chi-so-import.md). |
| BUG-N4-04 | Repo nhóm thiếu các export OpenpyxlBillingParser, build_meter_template_bytes và parse_meter_readings_excel trong excel_adapter.py. Bootstrap và bộ test phụ thuộc bị dừng ở bước import. | Lần chạy 16/12/2026 trên repo nhóm báo ImportError khi nạp test. Cùng các luồng E2E trên repo mẫu 958ef52 đều đạt. | Còn mở trong repo nhóm. |

Ba lỗi đầu được ghi theo lịch sử và hiện trạng cây mã nguồn. Các lần chạy mới có kết quả và ngày thực hiện trong [bảng kết quả](ket-qua/04-xe-chi-so-import.md).
