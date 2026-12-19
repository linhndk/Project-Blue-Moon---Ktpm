# Dữ liệu kiểm thử Phần 4

Toàn bộ bản ghi là dữ liệu giả. Mã căn hộ có tiền tố `TEST-`, email dùng miền dành cho thử nghiệm `example.invalid` và cột CCCD để trống.

| Tệp | Nội dung | Cách sử dụng |
|---|---|---|
| [Căn hộ, hộ khẩu, nhân khẩu](01_CanHo_HoKhau_NhanKhau_TEST.xlsx) | 20 căn hộ trong `Danh_muc_can_ho`, trong đó 15 có hộ. Sheet `Du_lieu` có 50 nhân khẩu, gồm 15 chủ hộ. | Nhập `Du_lieu` từ màn hình Hộ khẩu. Tạo riêng 5 căn hộ trống TEST-0016 đến TEST-0020 bằng chức năng Căn hộ. Tab danh mục dùng đối soát. |
| [Phương tiện](02_PhuongTien_TEST.xlsx) | 10 xe giả thuộc TEST-0001 đến TEST-0010. | Nhập sau khi đã tạo các hộ tương ứng. |
| [Công nợ tồn đầu kỳ](03_CongNo_TonDauKy_TEST.xlsx) | 15 dòng nợ giả. Tổng kiểm tra là 1.200.000 đồng. | Chạy kiểm tra trước, xác nhận mã hộ rồi mới ghi vào DB test. |

Thứ tự thử là dân cư → xe → nợ đầu kỳ. Đối chiếu dry-run với số dòng trên và xác nhận dữ liệu chưa thay đổi trước khi nhập chính thức. Nếu thử ca lỗi, sửa trên bản sao của workbook.
