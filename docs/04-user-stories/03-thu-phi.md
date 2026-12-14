# User stories Thu phí

**Huynh Thanh Tuan (Người 3)**. Phạm vi theo D02 gồm UC08, UC09, UC10 và UC19. Các tiêu chí dưới đây dùng để nghiệm thu với vai trò Kế toán.

| Mã | User story | Tiêu chí chấp nhận |
| --- | --- | --- |
| US-N3-01 · UC08 | Là Kế toán, tôi muốn tạo khoản thu và bảng giá để áp dụng một cách tính thống nhất. | 1. Cho trước cấu hình bắt buộc hợp lệ, khi lưu thì khoản mới xuất hiện trong danh mục. 2. Cho trước cách tính theo chỉ số, khi bỏ trống loại dịch vụ thì không lưu. 3. Khi chọn tự nguyện, biểu mẫu chuyển sang cách tính tự nguyện. |
| US-N3-02 · UC08 | Là Kế toán, tôi muốn sửa giá hoặc ngưng khoản thu để kiểm soát danh mục dùng cho các đợt mới. | 1. Khi lưu giá hợp lệ, danh mục hiển thị giá mới. 2. Khi ngưng dùng, khoản không còn là lựa chọn tạo đợt. 3. Khi xem đợt cũ, giá đã lưu trong đợt vẫn giữ nguyên. |
| US-N3-03 · UC09 | Là Kế toán, tôi muốn mở đợt thu gộp để hệ thống tạo công nợ cho các hộ hiệu lực. | 1. Khi chọn khoản hợp lệ và hạn nộp phù hợp, đợt mới ở trạng thái đang thu. 2. Với mỗi khoản bắt buộc, hệ thống sinh một dòng công nợ cho mỗi hộ hiệu lực. 3. Khoản tự nguyện có trong cấu hình đợt và không sinh công nợ. |
| US-N3-04 · UC09 | Là Kế toán, tôi muốn xem chi tiết và khóa sổ đợt để đối soát công nợ. | 1. Khi mở chi tiết, thấy đơn giá áp dụng và số phải nộp, đã nộp, còn lại theo hộ. 2. Khi xác nhận khóa, đợt chuyển sang đã khóa. 3. Hệ thống từ chối lập phiếu mới cho đợt đã khóa. |
| US-N3-05 · UC10 | Là Kế toán, tôi muốn tra cứu nợ của một hộ để thu đúng số tiền. | 1. Khi chọn hộ và đợt, giao diện hiển thị nợ hiện tại cùng nợ cũ chưa trả hết. 2. Khi bấm **Thu đủ**, ô số tiền bắt buộc nhận giá trị bằng tổng công nợ còn lại có thể thu. |
| US-N3-06 · UC10 | Là Kế toán, tôi muốn thu một phần hoặc thu đủ và ghi nhận đóng góp tự nguyện để phản ánh đúng số thực nhận. | 1. Khi số tiền hợp lệ, nợ cũ được phân bổ trước. 2. Đóng góp tự nguyện có dòng riêng. 3. Gửi lại yêu cầu với cùng `Idempotency-Key` sau khi phiếu đã lưu trả về chính phiếu đó. |
| US-N3-07 · UC10 | Là Kế toán, tôi muốn xem và in phiếu để giao chứng từ cho hộ. | 1. Sau khi lưu thành công, cửa sổ chi tiết hiển thị hộ, đợt thu, các dòng và tổng tiền. 2. Khi bấm **In phiếu thu**, trình duyệt mở hộp thoại in. |
| US-N3-08 · UC19 | Là Kế toán, tôi muốn hủy phiếu ghi nhầm để hoàn lại công nợ và giữ lịch sử thao tác. | 1. Khi cung cấp lý do hợp lệ, phiếu chuyển sang đã hủy và phần phân bổ bắt buộc được hoàn lại. 2. Khi lý do ngắn hơn 3 ký tự, thao tác bị từ chối. 3. Phiếu đã hủy hoặc có công nợ liên quan thuộc đợt đã khóa bị từ chối hủy. |
