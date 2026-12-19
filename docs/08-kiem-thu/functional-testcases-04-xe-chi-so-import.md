# Ca kiểm thử chức năng Phần 4

Dùng tài khoản thử nghiệm có quyền tương ứng, dữ liệu giả và cơ sở dữ liệu test. Với các ca API, kiểm tra cả response lẫn trạng thái sau yêu cầu.

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| FT-N4-01 | Excel xe có một biển hợp lệ và một dòng trống biển | Kiểm tra bằng parser xe | Có một dòng hợp lệ và báo lỗi của dòng thiếu biển |
| FT-N4-02 | Danh sách xe gồm ô tô hoặc xe máy đang gửi | Tính khoản thu theo xe và loại xe | Chỉ xe phù hợp được tính đúng theo đơn giá |
| FT-N4-03 | Hộ đang hiệu lực, biển chưa trùng | POST đăng ký xe rồi GET danh sách | 201, hiện biển và hộ đã chọn |
| FT-N4-04 | Xe đang gửi của hộ đã đăng ký | PATCH ngưng gửi; lọc lại trạng thái | Xe chuyển ngưng gửi và còn trong lịch sử |
| FT-N4-05 | Excel chỉ số có cũ 200, mới 100 | Đưa dòng qua parser chỉ số | Báo lỗi chỉ số mới nhỏ hơn chỉ số cũ |
| FT-N4-06 | Excel chỉ số có điện/nước và Internet hợp lệ | Đọc tệp bằng parser chỉ số | Nhận dữ liệu số và tên gói Internet đúng |
| FT-N4-07 | Excel dân cư có sheet Du_lieu với căn hộ và các thành viên hợp lệ | Đọc tệp qua parser dân cư | Đọc đủ các dòng và giữ đúng liên kết căn hộ |
| FT-N4-08 | Excel nợ có ngày chốt hợp lệ và tiền dạng số | Đọc tệp qua parser tồn đầu kỳ | Nhận đúng mã hộ, ngày chốt và số tiền |
| FT-N4-09 | Tệp .txt hoặc tệp giả có đuôi .xlsx | Đưa qua bộ kiểm tra upload | Tệp bị từ chối trước khi đọc workbook |
| FT-N4-10 | Tệp dân cư chứa mã căn hộ hợp lệ chưa có trong DB | POST nhập với dry_run=true rồi tra cứu mã | Hiện kết quả kiểm tra, DB chưa tạo căn hộ |
| FT-N4-11 | Tệp nợ đầu kỳ cho hộ chưa tồn tại | Kiểm tra tệp qua API | Hiện lỗi theo dòng, chưa ghi nợ |
