# Kết quả kiểm thử Thu phí

**Ngày kiểm tra** 14/12/2026. **Phạm vi** Huynh Thanh Tuan (Người 3).

Chạy tự động trên repo tham khảo `958ef52` và dữ liệu mẫu cục bộ. Môi trường gồm Python 3.12.16, PostgreSQL 16.16 và frontend Vite. Không dùng dữ liệu cư dân thật.

| Nhóm | Đã thiết kế | Kết quả |
| --- | ---: | --- |
| Chức năng | 10 | 10 đạt qua 5 hàm pytest. |
| Tích hợp | 5 | 5 đạt trong 1 kịch bản Sprint 3 trên PostgreSQL. |
| Giao diện | 25 | 24 đạt trên trình duyệt, 1 xác nhận qua API phân quyền, 0 chưa xác nhận. |

**Tổng pytest** 17 test đơn vị và 1 test E2E đạt. Trong 17 test đơn vị có 5 test Thu phí và 12 test chung. Frontend `npm run build` thành công.

## Kết quả từng ca

| Mã | Tình huống | Kết quả thực tế | Trạng thái |
| --- | --- | --- | --- |
| FT-TP-01 | Tính phí diện tích | Khớp kỳ vọng. 604.000 đồng | Đạt (pytest) |
| FT-TP-02 | Tính phí xe | Khớp kỳ vọng. 1.340.000 đồng | Đạt (pytest) |
| FT-TP-03 | Tính điện theo bậc | Khớp kỳ vọng. 240.000 đồng | Đạt (pytest) |
| FT-TP-04 | Tính gói Internet | Khớp kỳ vọng. 220.000 đồng | Đạt (pytest) |
| FT-TP-05 | Trả nợ cũ trước | Khớp kỳ vọng. 300.000 đồng vào nợ cũ, 150.000 đồng vào nợ mới | Đạt (pytest) |
| FT-TP-06 | Ghi tự nguyện | Khớp kỳ vọng. Dòng phân bổ riêng có cong_no_id rỗng | Đạt (pytest) |
| FT-TP-07 | Hoàn nợ khi hủy | Khớp kỳ vọng. Hoàn hai dòng nợ, bỏ qua dòng tự nguyện khi tính lại nợ | Đạt (pytest) |
| FT-TP-08 | Chặn thu đợt khóa | Khớp kỳ vọng. Báo ConflictError | Đạt (pytest) |
| FT-TP-09 | Chặn nộp quá dư nợ | Khớp kỳ vọng. Báo ValidationError | Đạt (pytest) |
| FT-TP-10 | Kiểm tra loại khoản và bảng giá | Khớp kỳ vọng. Báo ValidationError cho từng dữ liệu sai | Đạt (pytest) |
| IT-TP-01 | Quyền Thu phí | Khớp kỳ vọng. HTTP 403 cho hai tuyến. | Đạt (PostgreSQL) |
| IT-TP-02 | Tạo đợt và lưu giá | Khớp kỳ vọng. Khoản tự nguyện không sinh công nợ. Đợt cũ giữ 7.000 đồng/m², đợt mới dùng 9.000 đồng/m². | Đạt (PostgreSQL) |
| IT-TP-03 | Thu một phần và gửi lại | Khớp kỳ vọng. Cùng mã định danh phiếu, thu tổng 900.000 đồng và còn công nợ 780.000 đồng. | Đạt (PostgreSQL) |
| IT-TP-04 | Xem và hủy phiếu | Khớp kỳ vọng. Chi tiết có bốn dòng phân bổ. Phiếu sang DA_HUY, tổng còn nợ khôi phục về 1.480.000 đồng. | Đạt (PostgreSQL) |
| IT-TP-05 | Khóa đợt | Khớp kỳ vọng. Khóa trả 200. Lập phiếu mới trả 409. | Đạt (PostgreSQL) |
| UI-TP-01 | Danh mục – Mở trang Thu phí với tài khoản Kế toán | Khớp kỳ vọng. Bốn tab hiện ra, tab Khoản thu mở mặc định. | Đạt (trình duyệt) |
| UI-TP-02 | Danh mục – Mở khi có khoản bắt buộc và tự nguyện | Khớp kỳ vọng. Bảng hiển thị đúng nhãn loại của từng dòng. | Đạt (trình duyệt) |
| UI-TP-03 | Danh mục – Xem khoản có bảng giá và đơn vị | Khớp kỳ vọng. Hiện giá mặc định, đơn vị và số mức. | Đạt (trình duyệt) |
| UI-TP-04 | Danh mục – Tắt công tắc Sử dụng của một khoản | Khớp kỳ vọng. Yêu cầu cập nhật trạng thái thành công, danh mục phản ánh trạng thái mới. | Đạt (trình duyệt) |
| UI-TP-05 | Danh mục – Truy cập Thu phí bằng tài khoản ngoài quyền | Tài khoản Tổ trưởng nhận HTTP 403 ở API khoản thu. Chưa kiểm tra menu bằng trình duyệt. | Xác nhận qua API |
| UI-TP-06 | Tạo hoặc sửa khoản – Bấm Tạo khoản thu mới | Khớp kỳ vọng. Hộp thoại hiện, mặc định bắt buộc và cố định. | Đạt (trình duyệt) |
| UI-TP-07 | Tạo hoặc sửa khoản – Để trống tên rồi bấm OK | Khớp kỳ vọng. Hiện lỗi trường bắt buộc. | Đạt (trình duyệt) |
| UI-TP-08 | Tạo hoặc sửa khoản – Chọn tự nguyện | Khớp kỳ vọng. Cách tính chuyển thành tự nguyện và giá mặc định bằng 0. | Đạt (trình duyệt) |
| UI-TP-09 | Tạo hoặc sửa khoản – Chọn Theo chỉ số và chưa chọn dịch vụ | Khớp kỳ vọng. Trường Dịch vụ xuất hiện và báo bắt buộc khi lưu. | Đạt (trình duyệt) |
| UI-TP-10 | Tạo hoặc sửa khoản – Bấm Sửa giá rồi đổi giá hợp lệ | Khớp kỳ vọng. Danh mục hiển thị giá mới sau khi lưu. | Đạt (trình duyệt) |
| UI-TP-11 | Đợt thu – Mở tab Đợt thu & Công nợ | Khớp kỳ vọng. Danh sách đợt và các nhãn trạng thái được hiển thị. | Đạt (trình duyệt) |
| UI-TP-12 | Đợt thu – Bấm Mở đợt thu và bỏ trống trường bắt buộc | Khớp kỳ vọng. Biểu mẫu báo dữ liệu thiếu. | Đạt (trình duyệt) |
| UI-TP-13 | Đợt thu – Chọn ngày bắt đầu, hạn nộp và khoản hợp lệ rồi lưu | Khớp kỳ vọng. Xuất hiện đợt mới cùng thông báo số dòng công nợ. | Đạt (trình duyệt) |
| UI-TP-14 | Đợt thu – Bấm Chi tiết rồi xem công nợ hộ | Khớp kỳ vọng. Trang hiện bảng giá áp dụng, công nợ và số còn lại. | Đạt (trình duyệt) |
| UI-TP-15 | Đợt thu – Xác nhận khóa sổ đợt đang thu | Khớp kỳ vọng. Đợt đổi sang đã khóa, danh sách thu tiền bỏ đợt này. | Đạt (trình duyệt) |
| UI-TP-16 | Thu tiền – Chọn đợt đang thu và tìm hộ bằng mã | Khớp kỳ vọng. Hiện tổng nợ, nợ cũ và nợ hiện tại. | Đạt (trình duyệt) |
| UI-TP-17 | Thu tiền – Bấm Thu đủ khi hộ còn nợ | Khớp kỳ vọng. Ô tiền thu nhận giá trị đúng bằng tổng nợ có thể thu. | Đạt (trình duyệt) |
| UI-TP-18 | Thu tiền – Thu một phần và chọn Chuyển khoản | Khớp kỳ vọng. Lưu thành công, hiện phiếu mới và số dư thay đổi. | Đạt (trình duyệt) |
| UI-TP-19 | Thu tiền – Chưa chọn đợt nhưng đã chọn hộ | Khớp kỳ vọng. Nút Thu tiền & Lập phiếu không khả dụng. | Đạt (trình duyệt) |
| UI-TP-20 | Thu tiền – Nhập khoản bắt buộc cùng khoản tự nguyện | Khớp kỳ vọng. Phiếu có dòng tự nguyện riêng và tổng đúng. | Đạt (trình duyệt) |
| UI-TP-21 | Phiếu thu – Mở chi tiết phiếu | Khớp kỳ vọng. Thấy mã phiếu, hộ, đợt, hình thức và tổng tiền. | Đạt (trình duyệt) |
| UI-TP-22 | Phiếu thu – Bấm In phiếu thu | Khớp kỳ vọng. Trình duyệt gọi lệnh in. | Đạt (trình duyệt) |
| UI-TP-23 | Phiếu thu – Mở hộp thoại hủy và nhập lý do 2 ký tự | Khớp kỳ vọng. Biểu mẫu chặn gửi lý do quá ngắn. | Đạt (trình duyệt) |
| UI-TP-24 | Phiếu thu – Hủy phiếu hiệu lực với lý do hợp lệ | Khớp kỳ vọng. Hiện trạng thái đã hủy, công nợ được hoàn lại. | Đạt (trình duyệt) |
| UI-TP-25 | Phiếu thu – Mở phiếu đã hủy trong danh sách | Khớp kỳ vọng. Còn xem được phiếu, nút hủy lại không xuất hiện. | Đạt (trình duyệt) |

## Bằng chứng và lưu ý

- [Ảnh giao diện và phiếu mẫu](../../05-prototype/03-thu-phi/README.md). Ca in kiểm tra nút gọi chức năng in của trình duyệt. Kết quả không bao gồm bản in giấy.
- Kết quả trên môi trường cục bộ. UAT của nhóm vẫn cần thực hiện trên môi trường triển khai.
- pytest ghi cảnh báo deprecation từ Starlette và Alembic. Bản dựng frontend báo một chunk lớn nhưng hoàn tất.
