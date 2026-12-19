# API Phần 4 – Phương tiện, chỉ số và nhập Excel

Các đường dẫn dưới đây có tiền tố `/api/v1`. Gửi JWT Bearer cho các thao tác được cấp quyền. Endpoint nhập Excel nhận tệp `file` qua multipart và mặc định `dry_run=true`. Chỉ gửi `dry_run=false` sau khi kiểm tra kết quả xem trước.

| # | Nhóm | Phương thức và đường dẫn | Công dụng | Thành công |
|---|---|---|---|---|
| 1 | Phương tiện | GET `/phuong-tien` | Liệt kê và lọc xe đăng ký | 200 |
| 2 | Phương tiện | POST `/phuong-tien` | Đăng ký xe cho hộ khẩu | 201 |
| 3 | Phương tiện | PATCH `/phuong-tien/{vehicle_id}` | Ngưng gửi hoặc hủy đăng ký xe | 200 |
| 4 | Phương tiện | POST `/phuong-tien/import` | Kiểm tra hoặc nhập danh sách xe từ Excel | 200 |
| 5 | Chỉ số | GET `/chi-so` | Tra cứu chỉ số điện, nước và Internet theo kỳ | 200 |
| 6 | Chỉ số | POST `/chi-so` | Nhập mới hoặc cập nhật chỉ số cho căn hộ | 201 |
| 7 | Chỉ số | GET `/chi-so/template` | Tải mẫu Excel nhập chỉ số | 200, XLSX |
| 8 | Chỉ số | POST `/chi-so/import` | Kiểm tra hoặc nhập bảng chỉ số | 200 |
| 9 | Dân cư | GET `/nhan-khau/import/template` | Tải mẫu dữ liệu chuyển đổi | 200, XLSX |
| 10 | Dân cư | POST `/nhan-khau/import` | Kiểm tra hoặc nhập căn hộ, hộ khẩu, nhân khẩu | 200 |
| 11 | Nợ đầu kỳ | POST `/dot-thu/import-ton-dau-ky` | Kiểm tra hoặc nhập nợ theo hộ và kỳ | 200 |

Khi gọi API nhập, đọc `committed` và danh sách lỗi theo dòng trong body. HTTP 200 có thể chỉ biểu thị việc kiểm tra tệp đã hoàn tất.

Nguồn: [OpenAPI](../openapi.json), [router phương tiện/chỉ số/nợ](../../backend/app/modules/billing/adapters/inbound/vehicles_meters_router.py), [router nhân khẩu](../../backend/app/modules/residence/adapters/inbound/residents_router.py).
