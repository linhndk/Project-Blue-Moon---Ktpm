# Integration test cases – Thu phí

Năm tình huống thuộc một kịch bản E2E trong `backend/tests/integration/test_sprint3_e2e.py`. Kịch bản dùng PostgreSQL riêng, tạo tài khoản và dữ liệu thử trước các bước nghiệp vụ.

| Mã | Luồng | Các bước | Kết quả mong đợi |
| --- | --- | --- | --- |
| IT-TP-01 | Quyền Thu phí | Đăng nhập Tổ trưởng và gọi GET khoản thu, đợt thu | HTTP 403 cho hai tuyến. |
| IT-TP-02 | Tạo đợt và lưu giá | Tạo hộ, các khoản bắt buộc và tự nguyện. Mở đợt rồi đổi giá và mở đợt mới. | Khoản tự nguyện không sinh công nợ. Đợt cũ giữ 7.000 đồng/m², đợt mới dùng 9.000 đồng/m². |
| IT-TP-03 | Thu một phần và gửi lại | Thu 700.000 đồng bắt buộc và 200.000 đồng tự nguyện. Gửi lại cùng khóa. | Cùng mã định danh phiếu, thu tổng 900.000 đồng và còn công nợ 780.000 đồng. |
| IT-TP-04 | Xem và hủy phiếu | Đọc chi tiết phiếu rồi hủy kèm lý do hợp lệ. | Chi tiết có bốn dòng phân bổ. Phiếu sang DA_HUY, tổng còn nợ khôi phục về 1.480.000 đồng. |
| IT-TP-05 | Khóa đợt | Khóa đợt cũ rồi thử lập phiếu mới cho đợt đã khóa. | Khóa trả 200. Lập phiếu mới trả 409. |
