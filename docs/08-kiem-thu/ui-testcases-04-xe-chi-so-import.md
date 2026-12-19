# Ca kiểm thử giao diện Phần 4

Dùng trình duyệt desktop, tiếng Việt, tài khoản đúng quyền và dữ liệu thử. Hoàn nguyên dữ liệu giữa các ca có thay đổi.

## Danh sách xe

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| UI-N4-01 | Có 2 xe thuộc 2 căn hộ | Mở tab Phương tiện & Chỉ số | Hiện biển, căn hộ, loại và trạng thái |
| UI-N4-02 | Danh sách đã hiện | Tìm theo một phần biển | Chỉ hiện bản ghi khớp |
| UI-N4-03 | Danh sách đã hiện | Tìm theo mã căn hộ | Chỉ hiện xe của căn hộ khớp |
| UI-N4-04 | Có xe đang gửi | Chọn Ngưng gửi rồi hủy xác nhận | Trạng thái chưa đổi |
| UI-N4-05 | Có xe đang gửi | Xác nhận Ngưng gửi | Báo thành công và làm mới danh sách |

## Đăng ký xe

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| UI-N4-06 | Có hộ đủ điều kiện | Bấm Đăng ký xe | Hộp thoại mở với các trường cần điền |
| UI-N4-07 | Form trống | Bấm lưu | Hiện cảnh báo trường bắt buộc |
| UI-N4-08 | Hộ có hiệu lực, biển mới | Chọn hộ, loại xe, nhập biển và lưu | Form đóng, xe mới xuất hiện |
| UI-N4-09 | Biển đang được sử dụng | Nhập biển trùng rồi lưu | Hiện lỗi từ API và giữ form |
| UI-N4-10 | Form đang mở, chưa lưu | Bấm Hủy | Không phát sinh xe mới |

## Danh sách chỉ số

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| UI-N4-11 | Có bản ghi trong hai kỳ | Mở phần Chỉ số dịch vụ | Hiện căn hộ, dịch vụ, kỳ, giá trị |
| UI-N4-12 | Có chỉ số tháng 2026-11 | Lọc 2026-11 | Chỉ còn dữ liệu kỳ đó |
| UI-N4-13 | Có trường lọc kỳ, chưa lọc | Lọc một kỳ không có dữ liệu | Hiện trạng thái danh sách trống |
| UI-N4-14 | Có quyền tải mẫu | Bấm tải mẫu Excel | Nhận tệp XLSX hợp lệ |
| UI-N4-15 | Có quyền nhập | Bấm Nhập Excel | Hiện hộp thoại chọn tệp chỉ số |

## Nhập chỉ số

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| UI-N4-16 | Có căn hộ | Mở Nhập chỉ số | Hiện vùng chọn căn hộ, dịch vụ và kỳ |
| UI-N4-17 | Đã chọn điện | Để trống trường bắt buộc và lưu | Hiện lỗi trường bắt buộc |
| UI-N4-18 | Có kỳ chưa nhập | Nhập chỉ số cũ 100, mới 220 và lưu | Lưu xong thấy bản ghi |
| UI-N4-19 | Có căn hộ và kỳ hợp lệ | Nhập chỉ số cũ 220, mới 100 và lưu | Hiện lỗi và giữ form |
| UI-N4-20 | Chọn Internet | Nhập kỳ và tên gói hợp lệ rồi lưu | Lưu và hiển thị gói Internet |

## Nhập dân cư từ Excel

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| UI-N4-21 | Có quyền nhập dân cư | Mở hộp thoại nhập | Hiện nút tải mẫu và chọn tệp |
| UI-N4-22 | Hộp thoại mở | Tải mẫu dân cư | Tải XLSX mở được |
| UI-N4-23 | Tệp chưa chọn | Quan sát nút Kiểm tra/Nhập | Chưa thể gửi tệp |
| UI-N4-24 | Có tệp thiếu dữ liệu bắt buộc | Chọn tệp rồi kiểm tra | Hiện dòng, sheet và thông báo lỗi |
| UI-N4-25 | Có tệp dữ liệu hợp lệ | Kiểm tra, xác nhận nhập rồi tra cứu | Hiện kết quả đã ghi và tìm được bản ghi mới |
