# Ghi chú đọc hiểu – Phần 4: Phương tiện, Chỉ số, Import Excel & Kiểm thử

> Người thực hiện: **Trần Bảo Khanh (NGười 4)** · Nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`)
> Phạm vi: 30 file - module `billing`, khung dự án frontend, tài liệu D04.

---

## 1. Application và Domain thu phí:

Chỉ số dịch vụ (áp dụng cho điện, nước và internet) được ghi nhận theo từng căn hộ và từng kỳ tháng theo hai cách: nhập/cập nhật trực tiếp hoặc nhập hàng loạt từ Excel.
- Các thông tin bắt buộc: Mã căn hộ, kỳ tháng (định dạng YYYY-MM, ví dụ 2026-11), loại dịch vụ (DIEN, NUOC hoặc INTERNET), chỉ số cũ và chỉ số mới; có thể kèm thêm ghi chú gói (ghi_chu_goi).
- Điều kiện hợp lệ của chỉ số: Chỉ số cũ phải lớn hơn hoặc bằng 0, và chỉ số mới phải lớn hơn hoặc bằng chỉ số cũ. Lượng tiêu thụ được tính bằng hiệu giữa chỉ số mới và chỉ số cũ.
-Cơ chế ghi / cập nhật: Khi ghi nhận cho một căn hộ, kỳ tháng và loại dịch vụ, hệ thống thực hiện thao tác cập nhật nếu đã tồn tại hoặc tạo mới nếu chưa có. Nếu nhập qua Excel, hệ thống kiểm tra mã căn hộ có tồn tại hay không; ở chế độ chạy thử, hệ thống chỉ kiểm tra và báo cáo kết quả mà chưa ghi vào dữ liệu chính thức.

Nhập công nợ tồn đầu kỳ là việc đưa số dư nợ còn lại của các hộ gia đình phát sinh từ trước khi hệ thống vận hành chính thức (trước Go-live) vào hệ thống quản lý thu phí.
- Dữ liệu đầu vào từ Excel: Mỗi dòng cần có mã căn hộ, mã hộ khẩu, số tiền tồn nợ (VNĐ) và ngày chốt sổ, có thể kèm diễn giải. Hệ thống kiểm tra định dạng số tiền (không âm) và ngày chốt sổ hợp lệ, đồng thời đối chiếu mã hộ khẩu có tồn tại trong hệ thống hay không. Những dòng có số tiền tồn nợ lớn hơn 0 và hợp lệ mới được đưa vào danh sách xử lý.
- Cách hệ thống ghi nhận: Nếu không phải chạy thử và không có lỗi, hệ thống sẽ tìm hoặc tạo khoản thu mang tên "Công nợ tồn đầu kỳ", tạo một đợt thu riêng mang tên "Công nợ tồn đầu kỳ trước Go-live" theo tháng của ngày chốt sổ, gắn khoản thu vào đợt thu đó và tạo bản ghi công nợ ở trạng thái chưa nộp cho từng hộ khẩu tương ứng.