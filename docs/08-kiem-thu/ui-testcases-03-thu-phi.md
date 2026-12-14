# UI test cases – Thu phí

25 ca cho 5 nhóm màn hình. Dùng một tài khoản Kế toán, một tài khoản Tổ trưởng và dữ liệu giả lập gồm hộ, đợt thu và phiếu. Dùng ID ca để đối chiếu kết quả và chạy lại.

| Mã | Màn hình | Các bước và dữ liệu | Kết quả mong đợi |
| --- | --- | --- | --- |
| UI-TP-01 | Danh mục | Mở trang Thu phí với tài khoản Kế toán | Bốn tab hiện ra, tab Khoản thu mở mặc định. |
| UI-TP-02 | Danh mục | Mở khi có khoản bắt buộc và tự nguyện | Bảng hiển thị đúng nhãn loại của từng dòng. |
| UI-TP-03 | Danh mục | Xem khoản có bảng giá và đơn vị | Hiện giá mặc định, đơn vị và số mức. |
| UI-TP-04 | Danh mục | Tắt công tắc Sử dụng của một khoản | Yêu cầu cập nhật trạng thái thành công, danh mục phản ánh trạng thái mới. |
| UI-TP-05 | Danh mục | Truy cập Thu phí bằng tài khoản ngoài quyền | Menu hoặc tuyến Thu phí bị giới hạn theo vai trò. |
| UI-TP-06 | Tạo hoặc sửa khoản | Bấm Tạo khoản thu mới | Hộp thoại hiện, mặc định bắt buộc và cố định. |
| UI-TP-07 | Tạo hoặc sửa khoản | Để trống tên rồi bấm OK | Hiện lỗi trường bắt buộc. |
| UI-TP-08 | Tạo hoặc sửa khoản | Chọn tự nguyện | Cách tính chuyển thành tự nguyện và giá mặc định bằng 0. |
| UI-TP-09 | Tạo hoặc sửa khoản | Chọn Theo chỉ số và chưa chọn dịch vụ | Trường Dịch vụ xuất hiện và báo bắt buộc khi lưu. |
| UI-TP-10 | Tạo hoặc sửa khoản | Bấm Sửa giá rồi đổi giá hợp lệ | Danh mục hiển thị giá mới sau khi lưu. |
| UI-TP-11 | Đợt thu | Mở tab Đợt thu & Công nợ | Danh sách đợt và các nhãn trạng thái được hiển thị. |
| UI-TP-12 | Đợt thu | Bấm Mở đợt thu và bỏ trống trường bắt buộc | Biểu mẫu báo dữ liệu thiếu. |
| UI-TP-13 | Đợt thu | Chọn ngày bắt đầu, hạn nộp và khoản hợp lệ rồi lưu | Xuất hiện đợt mới cùng thông báo số dòng công nợ. |
| UI-TP-14 | Đợt thu | Bấm Chi tiết rồi xem công nợ hộ | Trang hiện bảng giá áp dụng, công nợ và số còn lại. |
| UI-TP-15 | Đợt thu | Xác nhận khóa sổ đợt đang thu | Đợt đổi sang đã khóa, danh sách thu tiền bỏ đợt này. |
| UI-TP-16 | Thu tiền | Chọn đợt đang thu và tìm hộ bằng mã | Hiện tổng nợ, nợ cũ và nợ hiện tại. |
| UI-TP-17 | Thu tiền | Bấm Thu đủ khi hộ còn nợ | Ô tiền thu nhận giá trị đúng bằng tổng nợ có thể thu. |
| UI-TP-18 | Thu tiền | Thu một phần và chọn Chuyển khoản | Lưu thành công, hiện phiếu mới và số dư thay đổi. |
| UI-TP-19 | Thu tiền | Chưa chọn đợt nhưng đã chọn hộ | Nút Thu tiền & Lập phiếu không khả dụng. |
| UI-TP-20 | Thu tiền | Nhập khoản bắt buộc cùng khoản tự nguyện | Phiếu có dòng tự nguyện riêng và tổng đúng. |
| UI-TP-21 | Phiếu thu | Mở chi tiết phiếu | Thấy mã phiếu, hộ, đợt, hình thức và tổng tiền. |
| UI-TP-22 | Phiếu thu | Bấm In phiếu thu | Trình duyệt gọi lệnh in. |
| UI-TP-23 | Phiếu thu | Mở hộp thoại hủy và nhập lý do 2 ký tự | Biểu mẫu chặn gửi lý do quá ngắn. |
| UI-TP-24 | Phiếu thu | Hủy phiếu hiệu lực với lý do hợp lệ | Hiện trạng thái đã hủy, công nợ được hoàn lại. |
| UI-TP-25 | Phiếu thu | Mở phiếu đã hủy trong danh sách | Còn xem được phiếu, nút hủy lại không xuất hiện. |
