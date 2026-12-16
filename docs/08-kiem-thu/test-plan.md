# Kế hoạch kiểm thử BlueMoon-FMS

## Phạm vi và phân công

| Phần | Phạm vi | Người phụ trách |
|---|---|---|
| 1 | Đăng nhập, vai trò, cấu hình và nhật ký | Người 1 |
| 2 | Căn hộ, hộ khẩu, nhân khẩu | Linh |
| 3 | Khoản thu, đợt thu, phiếu thu | Huỳnh Thanh Tuấn |
| 4 | Xe, chỉ số, nhập Excel và tồn đầu kỳ | Khanh |
| 5 | Tạm trú/vắng, báo cáo, nhắc nợ và triển khai | Đỗ Tuấn Anh |

## Công cụ và cách chạy

- Chạy unit test bằng pytest trong `backend/`. Kiểm tra quy tắc dữ liệu, phép tính và trường hợp biên trước.
- Chạy `tests/integration/` với PostgreSQL 16 dành riêng cho test. Fixture dùng Alembic để tạo lại schema. Tuyệt đối không trỏ sang cơ sở dữ liệu dùng chung.
- Chạy luồng UI trên Chrome hoặc Edge, ghi lại vai trò, đầu vào, kết quả và ảnh. Kiểm tra cả quyền thao tác và thông báo lỗi.
- Chạy `npm run build` trong `frontend/` để kiểm tra TypeScript và bundle. Dùng workbook giả trong [test-data](test-data/test-data.md) cho UAT.
- Gắn ngày chạy, commit hoặc phiên bản kiểm thử và bằng chứng vào từng [báo cáo kết quả](bao-cao-kiem-thu.md).

## Tiêu chí đạt

Toàn bộ ca ưu tiên cao và ba luồng xuyên phân hệ phải đạt. Tiền và số dư phải khớp đến từng đồng. Dry-run không thay đổi dữ liệu, lỗi cấu trúc Excel có thông báo và thao tác ghi chỉ thực hiện với đúng vai trò. Ca chưa chạy giữ trạng thái “chưa chạy”. Lỗi nghiêm trọng phải được sửa và chạy lại trước khi nghiệm thu.
