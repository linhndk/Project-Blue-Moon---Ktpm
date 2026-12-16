# UI test case – Phần Tạm trú/vắng, Báo cáo & Dashboard

> Người viết: **Đỗ Tuấn Anh (Người 5)** · Kiểm thử thủ công trên giao diện (xem wireframe ở `docs/05-prototype/05-tam-tru-bao-cao-trien-khai/`).
> Cột **Kết quả thực tế / Đạt?** cập nhật ngày **16/12/2026** trên bản chạy Docker đầy đủ (`958ef52`, `http://127.0.0.1/`): đã xác nhận **5/16 ca đạt** (`UI-N5-01, 07, 10, 12, 13`, ảnh chụp lưu tại `ket-qua/images/`), các ca còn lại để trống chờ kiểm thử bổ sung.

| Mã | Màn hình | Các bước | Dữ liệu | Kết quả mong đợi | Thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-N5-01 | 01 Tạm trú / Tạm vắng | Đăng nhập Tổ trưởng → mở menu "Tạm trú / Tạm vắng" (`/tam-tru-vang`) | — | Hiện tiêu đề, nút **Đăng ký mới**, thanh tìm kiếm/lọc và bảng 8 cột (10 dòng/trang) | Đúng giao diện & đủ 8 cột (`05-tam-tru-tam-vang.png`) | Đạt |
| UI-N5-02 | 01 Tạm trú / Tạm vắng | Tìm theo tên hoặc 4 số cuối CCCD vào ô tìm kiếm | `7788` | Chỉ hiện các hồ sơ khớp từ khóa | | |
| UI-N5-03 | 01 Tạm trú / Tạm vắng | Bật công tắc "Sắp hết hạn (≤ 7 ngày)" | — | Gọi API kèm `expiring_days=7`, chỉ hiện hồ sơ sắp hết hạn | | |
| UI-N5-04 | 01 Tạm trú / Tạm vắng | Chọn bộ lọc "Loại hồ sơ" = Tạm vắng, "Trạng thái" = Hiệu lực | — | Chỉ hiện hồ sơ `TAM_VANG` đang `HIEU_LUC` | | |
| UI-N5-05 | 01 Tạm trú / Tạm vắng | Bấm nút **Kết thúc** trên 1 dòng `HIEU_LUC` → xác nhận `Popconfirm` | — | Trạng thái chuyển `Hết hạn`; nếu là Tạm vắng thì nhân khẩu về `Thường trú` | | |
| UI-N5-06 | 01 Tạm trú / Tạm vắng | Đăng nhập Kế toán hoặc ADMIN rồi truy cập `/tam-tru-vang` | — | Không thấy menu "Tạm trú / Tạm vắng" (hoặc trang 403 / API 403) | | |
| UI-N5-07 | 02 Modal Đăng ký mới | Bấm **Đăng ký mới** → chọn "Tạm trú" → nhập đủ căn hộ, họ tên, CCCD 12 số, khoảng ngày → bấm OK | `A-101`, `Nguyễn Văn Khách`, `001095007788` | Đóng modal, hiện thông báo thành công, dòng mới xuất hiện ở bảng | Tạo thành công dòng Tạm trú `B-0501` (`Khách`) | Đạt |
| UI-N5-08 | 02 Modal Đăng ký mới | Tick "Người thuê dài hạn", bỏ trống Ngày sinh → bấm OK | — | Báo lỗi bắt buộc nhập Ngày sinh, không gửi API | | |
| UI-N5-09 | 02 Modal Đăng ký mới | Tick "Người thuê dài hạn", nhập đủ Ngày sinh & Giới tính → bấm OK | `01/05/1995`, `Nam` | Tạo hồ sơ tạm trú và thêm luôn nhân khẩu `TAM_TRU` trong hộ | | |
| UI-N5-10 | 02 Modal Đăng ký mới | Chuyển radio sang "Tạm vắng (cư dân)" → chọn cư dân → chọn ngày → bấm OK | Cư dân `THUONG_TRU` | Tạo hồ sơ `TAM_VANG`, danh sách nhân khẩu đổi sang trạng thái `Tạm vắng` | Tạo thành công dòng Tạm vắng `B-0501` (`Phạm Minh Tuấn`) | Đạt |
| UI-N5-11 | 02 Modal Gia hạn | Bấm **Gia hạn** trên 1 dòng `HIEU_LUC` → chọn Đến ngày mới → bấm OK | `+30 ngày` | Cập nhật cột Thời hạn và Lý do trên bảng | | |
| UI-N5-12 | 03 Dashboard Tổ trưởng | Đăng nhập `TO_TRUONG` → mở `/` | — | Hiện 4 KPI dân cư/tạm trú và 3 khối: trạng thái cư trú, giới tính, 4 nhóm tuổi (`0-5`, `6-17`, `18-59`, `60+`) | Đủ 4 KPI và 3 khối thống kê (`05-dashboard-to-truong.png`) | Đạt |
| UI-N5-13 | 04 Dashboard Kế toán | Đăng nhập `KE_TOAN` → mở `/` | — | Hiện 4 KPI tiền tệ VNĐ (Phải thu, Đã thu, Còn lại, Tỷ lệ thu `%`) và 2 bảng theo Đợt / Hộ nợ nhiều nhất | Hiện `200.000 VNĐ` và 2 bảng (`05-dashboard-ke-toan.png`) | Đạt |
| UI-N5-14 | 04 Dashboard ADMIN | Đăng nhập `ADMIN` → mở `/` | — | Hiện 3 KPI tài khoản/nhật ký và nút **Mở trang Quản trị Hệ thống** | | |
| UI-N5-15 | 04 Dashboard chung | Ngắt backend hoặc giả lập lỗi `/health` rồi tải `/` | — | Hiện `Alert` cảnh báo *"Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại kết nối mạng."* | | |
| UI-N5-16 | Xuất báo cáo & Nhắc nợ | Đăng nhập `KE_TOAN` vào Thu phí → bấm xuất Excel / PDF hoặc Gửi nhắc nợ; đăng nhập `TO_TRUONG` vào Hộ khẩu → bấm **Xuất Excel Dân cư** | — | Tải đúng tệp `.xlsx`/`.pdf`; Kế toán gọi `/bao-cao/dan-cu.xlsx` bị chặn 403 | | |

**Tổng:** 16 ca cho 4 màn hình/luồng UI (≥ 15 ca yêu cầu).
