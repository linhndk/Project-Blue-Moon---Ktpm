# UI test case – Phần Dân cư

> Người viết: **Linh (Người 2)** · Kiểm thử thủ công trên giao diện (xem wireframe ở `docs/05-prototype/02-dan-cu/`).
> Cột **Kết quả thực tế / Đạt?** điền khi chạy thử app (hướng dẫn chạy: tab "Hướng dẫn Git" mục 7 trong file phân công). Hiện **chưa chạy trên giao diện** – để trống.

| Mã | Màn hình | Các bước | Dữ liệu | Kết quả mong đợi | Thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-DC-01 | 01 Danh sách hộ | Đăng nhập Tổ trưởng → menu "Hộ khẩu & Căn hộ" | — | Hiện bảng hộ khẩu với 7 cột, có 4 nút Lập hộ khẩu mới, Thêm căn hộ, Nhập từ Excel, Xuất Excel Dân cư | | |
| UI-DC-02 | 01 Danh sách hộ | Gõ "A101" vào ô tìm kiếm | A101 | Chỉ còn hộ của căn A101 | | |
| UI-DC-03 | 01 Danh sách hộ | Đăng nhập Kế toán → menu "Hộ khẩu & Căn hộ" | — | Xem được bảng hộ khẩu, **không** có 4 nút thao tác và **không** có tab "Tra cứu Nhân khẩu" | | |
| UI-DC-04 | 01 Danh sách hộ | Đăng nhập ADMIN | — | Menu **không** có "Hộ khẩu & Căn hộ" | | |
| UI-DC-05 | 01 Danh sách hộ | Tạo > 10 hộ, chuyển trang | 11 hộ | Có phân trang 10 dòng / trang, trang 2 có 1 hộ | | |
| UI-DC-06 | 02 Tra cứu nhân khẩu | Chọn tab "Tra cứu Nhân khẩu" | — | Hiện bảng 7 cột + ô tìm + lọc trạng thái | | |
| UI-DC-07 | 02 Tra cứu nhân khẩu | Tìm theo 4 số cuối CCCD | 2345 | Đúng người có CCCD kết thúc 2345 | | |
| UI-DC-08 | 02 Tra cứu nhân khẩu | Lọc "Đã chuyển đi" | — | Chỉ hiện người đã chuyển đi, nhãn màu xám | | |
| UI-DC-09 | 02 Tra cứu nhân khẩu | Xem cột CCCD khi là Tổ trưởng | — | Đủ 12 số; trẻ em hiện "—" | | |
| UI-DC-10 | 02 Tra cứu nhân khẩu | Tìm chuỗi không tồn tại | "zzzz" | Bảng trống, hiện "Không có dữ liệu" | | |
| UI-DC-11 | 03 Chi tiết hộ | Bấm "Chi tiết" một hộ | HK-A101 | Mở ngăn kéo: thông tin hộ + tab Nhân khẩu (n) + Lịch sử (n) | | |
| UI-DC-12 | 03 Chi tiết hộ | Mở tab Lịch sử biến động | — | Có dòng LAP_MOI với thời điểm dd/MM/yyyy | | |
| UI-DC-13 | 03 Chi tiết hộ | Mở chi tiết khi là Kế toán | — | Không có nút Thêm nhân khẩu / Đổi chủ hộ / Tách hộ; CCCD bị che | | |
| UI-DC-14 | 03 Chi tiết hộ | Bấm ✕ | — | Ngăn kéo đóng, quay về danh sách | | |
| UI-DC-15 | 03 Chi tiết hộ | Sau khi thêm nhân khẩu | — | Số trong "Nhân khẩu (n)" tăng 1 | | |
| UI-DC-16 | 04 Lập hộ khẩu | Mở hộp thoại Lập hộ khẩu | — | Ô "Căn hộ trống" chỉ liệt kê căn đang Trống | | |
| UI-DC-17 | 04 Lập hộ khẩu | Nhập đủ, bấm Đồng ý | Căn B301, chủ hộ hợp lệ | Thông báo thành công; hộ `HK-B301` xuất hiện trong bảng | | |
| UI-DC-18 | 04 Lập hộ khẩu | Bỏ trống Họ tên chủ hộ | — | Báo lỗi bắt buộc nhập, không gửi | | |
| UI-DC-19 | 04 Lập hộ khẩu | Nhập CCCD 11 số | 00109901234 | Báo lỗi "đúng 12 chữ số" | | |
| UI-DC-20 | 04 Lập hộ khẩu | Thêm căn hộ trùng mã | A101 | Báo lỗi "Mã căn hộ đã tồn tại" | | |
| UI-DC-21 | 05 Đổi chủ hộ | Chọn chủ hộ mới, nhập lý do, bấm Đồng ý | Nguyễn Thị Lan | Cột Chủ hộ đổi; lịch sử có DOI_CHU_HO | | |
| UI-DC-22 | 05 Đổi chủ hộ | Chọn một người đã chuyển đi làm chủ hộ mới, bấm Đồng ý | Lê Văn Tùng | Báo lỗi "không còn cư trú tại hộ", chủ hộ không đổi | | |
| UI-DC-23 | 05 Tách hộ | Chọn căn trống, tick 2 người, chọn chủ hộ mới | — | Hộ mới xuất hiện; 2 người chuyển sang hộ mới | | |
| UI-DC-24 | 05 Tách hộ | Không chọn chủ hộ mới | — | Báo lỗi bắt buộc | | |
| UI-DC-25 | 05 Tách hộ | Ô "Căn hộ đích" | — | Chỉ liệt kê căn đang Trống | | |
| UI-DC-26 | 06 Thêm nhân khẩu | Nhập trẻ em, bỏ trống CCCD, bấm Đồng ý | Trần Minh Khôi, 2015 | Lưu thành công, CCCD hiện "—" | | |
| UI-DC-27 | 06 Thêm nhân khẩu | Ngày sinh ở tương lai | 01/01/2030 | Báo lỗi | | |
| UI-DC-28 | 06 Cập nhật nhân khẩu | Bấm Sửa một thành viên → đổi trạng thái sang Đã chuyển đi + nhập Lý do biến động | — | Nhãn trạng thái đổi; người vẫn còn trong danh sách | | |
| UI-DC-29 | 06 Cập nhật nhân khẩu | Đổi trạng thái **chủ hộ** → Đã mất | — | Báo lỗi "đổi chủ hộ trước" (BR02/BR05) | | |
| UI-DC-30 | 06 Thêm nhân khẩu | Bấm Hủy | — | Đóng hộp thoại, không lưu | | |

**Tổng:** 30 ca cho 6 màn hình (≥ 5 ca / màn hình).
