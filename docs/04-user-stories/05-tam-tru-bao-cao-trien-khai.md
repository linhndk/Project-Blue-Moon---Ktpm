# User Stories – Phần Tạm trú/vắng, Thống kê, Báo cáo, Nhắc nợ & Dashboard

> Người viết: **Đỗ Tuấn Anh (Người 5)** · Liên quan: UC06, UC13, UC14, UC15, UC16 (D02), PBI-06, PBI-13, PBI-14, PBI-15, PBI-16
> Mẫu: *Là <vai trò>, tôi muốn <việc> để <lợi ích>* + tiêu chí chấp nhận *Cho trước / Khi / Thì*.

---

### US-N5-01 – Đăng ký tạm trú cho khách hoặc người thuê căn hộ
**Là** Tổ trưởng dân phố, **tôi muốn** đăng ký hồ sơ tạm trú gắn với căn hộ (nhập họ tên, CCCD, khoảng thời gian, lý do và tùy chọn tạo luôn nhân khẩu `TAM_TRU` cho người thuê dài hạn) **để** theo dõi đầy đủ cư dân thực tế đang sinh sống tại chung cư.
- Cho trước căn hộ tồn tại và `den_ngay >= tu_ngay`, họ tên ≥ 2 ký tự · Khi bấm Lưu · Thì hệ thống tạo bản ghi `TAM_TRU_TAM_VANG` trạng thái `HIEU_LUC` và mã hóa CCCD nếu có.
- Cho trước tùy chọn "Người thuê dài hạn" được chọn · Khi thiếu ngày sinh hoặc giới tính, hoặc căn hộ chưa có hộ khẩu hiệu lực · Thì báo lỗi 422 và không lưu.
- Cho trước `den_ngay < tu_ngay` · Khi bấm Lưu · Thì báo lỗi 422 "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu".
*API:* `POST /api/v1/tam-tru-vang`

### US-N5-02 – Đăng ký tạm vắng cho nhân khẩu đang cư trú
**Là** Tổ trưởng dân phố, **tôi muốn** đăng ký tạm vắng cho một nhân khẩu đang `THUONG_TRU` hoặc `TAM_TRU` **để** nắm rõ ai đang vắng mặt tại căn hộ trong một khoảng thời gian.
- Cho trước nhân khẩu đang cư trú hợp lệ và khoảng thời gian hợp lệ · Khi bấm Lưu · Thì tạo hồ sơ `TAM_VANG` trạng thái `HIEU_LUC` và cập nhật trạng thái nhân khẩu đó sang `TAM_VANG` trong cùng transaction.
- Cho trước nhân khẩu không tồn tại hoặc đã chuyển đi/mất · Khi bấm Lưu · Thì báo lỗi 404.
*API:* `POST /api/v1/tam-tru-vang`

### US-N5-03 – Tra cứu và lọc hồ sơ tạm trú / tạm vắng sắp hết hạn
**Là** Tổ trưởng dân phố, **tôi muốn** tìm hồ sơ tạm trú/tạm vắng theo tên, căn hộ, 4 số cuối CCCD và lọc riêng các hồ sơ sắp hết hạn trong 7 ngày **để** chủ động nhắc cư dân gia hạn hoặc làm thủ tục kết thúc.
- Khi nhập từ khóa hoặc chọn loại/trạng thái · Thì bảng cập nhật đúng danh sách phân trang (10 dòng/trang).
- Khi bật công tắc "Sắp hết hạn (≤ 7 ngày)" · Thì API nhận `expiring_days=7` và chỉ trả về hồ sơ còn hiệu lực sắp đến `den_ngay`.
- Cho trước người xem là Kế toán hoặc ADMIN gọi `/tam-tru-vang` · Thì bị chặn 403 theo PyCasbin (hoặc CCCD che nếu được cấp quyền xem).
*API:* `GET /api/v1/tam-tru-vang`

### US-N5-04 – Gia hạn hoặc kết thúc hồ sơ tạm trú / tạm vắng
**Là** Tổ trưởng dân phố, **tôi muốn** gia hạn ngày kết thúc hoặc kết thúc/hủy hồ sơ tạm trú/tạm vắng **để** cập nhật đúng trạng thái cư trú thực tế.
- Cho trước hồ sơ đang `HIEU_LUC` và ngày mới `>= tu_ngay` · Khi gia hạn · Thì cập nhật `den_ngay` mới và ghi nhật ký `UPDATE`.
- Cho trước hồ sơ đang `HET_HAN` hoặc `DA_HUY` · Khi cố gia hạn · Thì báo lỗi 422.
- Cho trước hồ sơ `TAM_VANG` có liên kết nhân khẩu · Khi chuyển sang `HET_HAN` hoặc `DA_HUY` · Thì nhân khẩu liên kết tự khôi phục về `THUONG_TRU`.
*API:* `PATCH /api/v1/tam-tru-vang/{record_id}`

### US-N5-05 – Xem thống kê dân cư trên Dashboard Tổ trưởng
**Là** Tổ trưởng dân phố, **tôi muốn** xem thống kê số hộ hiệu lực, tổng nhân khẩu đang cư trú, phân bố theo trạng thái/giới tính/4 nhóm tuổi (`0-5`, `6-17`, `18-59`, `60+`) và số hồ sơ tạm trú/vắng sắp hết hạn **để** phục vụ báo cáo Tổ dân phố và Công an phường.
- Khi đăng nhập bằng `TO_TRUONG` và mở trang Tổng quan (`/`) · Thì hiển thị 4 thẻ KPI và 3 bảng phân bố dân cư.
- Khi có người thuê dài hạn `TAM_TRU` · Thì được tính vào `active_total`, giới tính và nhóm tuổi tương ứng; người `DA_CHUYEN_DI`/`DA_MAT` không tính vào nhóm đang cư trú.
*API:* `GET /api/v1/thong-ke/dan-cu`

### US-N5-06 – Gửi email nhắc nợ tự động qua Outbox
**Là** Kế toán BQT, **tôi muốn** kích hoạt gửi email nhắc nợ hàng loạt cho các hộ còn nợ trong một đợt thu đang mở **để** đôn đốc cư dân nộp phí đúng hạn mà không bị quá tải máy chủ SMTP.
- Cho trước đợt thu đang `DANG_THU` · Khi bấm Gửi nhắc nợ · Thì hệ thống chỉ tạo bản ghi `LICH_SU_NHAC_NO` cho các hộ có `tong_no_con_lai > 0`, ghi `KHONG_CO_EMAIL` nếu chủ hộ chưa có email, và xếp `DANG_CHO` cho các hộ có email trong phạm vi quota ngày (mặc định 300 thư/24h).
- Cho trước đợt thu đã khóa sổ (`DA_KHOA`) · Khi gọi nhắc nợ · Thì từ chối 409 (BR08).
- Khi `BackgroundTasks` chạy gửi qua SMTP · Thì giới hạn tốc độ 2 thư/giây và cập nhật trạng thái thành `THANH_CONG` hoặc `LOI_GUI`.
*API:* `POST /api/v1/dot-thu/{dot_thu_id}/nhac-no`

### US-N5-07 – Xem lịch sử gửi email nhắc nợ
**Là** Kế toán BQT, **tôi muốn** xem danh sách lịch sử nhắc nợ của từng đợt thu **để** biết hộ nào đã gửi thành công, hộ nào lỗi gửi hoặc thiếu email để liên hệ trực tiếp.
- Khi mở lịch sử nhắc nợ của một đợt thu hợp lệ · Thì trả về danh sách gồm `email_nhan`, `tong_no_nhac`, `trang_thai`, `thoi_diem_gui` mới nhất trước.
- Khi truyền `dot_thu_id` không tồn tại · Thì trả về 404.
*API:* `GET /api/v1/dot-thu/{dot_thu_id}/nhac-no`

### US-N5-08 – Xem thống kê tình hình thu phí trên Dashboard Kế toán
**Là** Kế toán BQT, **tôi muốn** xem tổng phải thu, tổng đã thu, công nợ còn lại, tỷ lệ thu `%`, bảng theo từng đợt và top 10 hộ còn nợ nhiều nhất **để** theo dõi tiến độ thu phí toàn chung cư.
- Khi đăng nhập bằng `KE_TOAN` và mở trang Tổng quan (`/`) · Thì hiển thị 4 thẻ KPI tiền tệ VNĐ và 2 bảng thống kê theo đợt / hộ nợ nhiều nhất.
- Khi lọc theo `?dot_thu_id=...` · Thì số liệu chỉ tính riêng đợt thu đó.
*API:* `GET /api/v1/thong-ke/thu-phi`

### US-N5-09 – Xuất báo cáo thu phí Excel và PDF
**Là** Kế toán BQT, **tôi muốn** xuất báo cáo công nợ & tình hình thu phí ra tệp `.xlsx` hoặc `.pdf` **để** trình Ban quản trị và lưu hồ sơ kiểm toán.
- Khi gọi xuất Excel (`/bao-cao/thu-phi.xlsx`) · Thì tải về tệp `.xlsx` có 8 cột chi tiết và dòng `TỔNG CỘNG`, mọi ô chữ bắt đầu bằng `= + - @` đều được chèn dấu `'` chống công thức độc hại.
- Khi gọi xuất PDF (`/bao-cao/thu-phi.pdf`) · Thì tải về tệp PDF hợp lệ (`%PDF-`) có 7 cột và dòng `TỔNG CỘNG`.
*API:* `GET /api/v1/bao-cao/thu-phi.xlsx`, `GET /api/v1/bao-cao/thu-phi.pdf`

### US-N5-10 – Xuất danh sách nhân khẩu ra Excel (đã che CCCD)
**Là** Tổ trưởng dân phố, **tôi muốn** xuất danh sách nhân khẩu toàn chung cư ra tệp `.xlsx` **để** đối soát định kỳ mà vẫn bảo mật số CCCD.
- Cho trước tài khoản `TO_TRUONG` bấm "Xuất Excel Dân cư" · Thì tải về tệp `.xlsx` 8 cột, trong đó cột CCCD hiển thị dạng đã che `********1234`.
- Cho trước tài khoản `KE_TOAN` gọi `/bao-cao/dan-cu.xlsx` · Thì bị từ chối 403 theo PyCasbin.
*API:* `GET /api/v1/bao-cao/dan-cu.xlsx`
