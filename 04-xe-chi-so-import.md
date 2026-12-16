# User Stories – Phần 4: Phương tiện, Chỉ số dịch vụ & Import Excel

- **Mã nhóm:** `US-N4-01` – `US-N4-08`
- **Nguồn tham chiếu:** `docs/doc-hieu/04-xe-chi-so-import.md`, `D02` (`D02_Dac_ta_yeu_cau_SRS.docx` v1.2)

---

## US-N4-01: Xem và tìm kiếm danh sách phương tiện gửi xe
**Story:** Là Kế toán, tôi muốn xem và tìm kiếm danh sách phương tiện gửi tại chung cư (theo hộ khẩu, loại xe, trạng thái hoặc biển số) để đối soát số lượng phương tiện tính phí nhanh chóng.

**Tiêu chí chấp nhận:**
- **Cho trước** Kế toán đã đăng nhập với vai trò `KE_TOAN` và mở tab quản lý phương tiện gửi xe (`SC09`).
- **Khi** nhập từ khóa biển số, mã căn hộ/mã hộ hoặc chọn bộ lọc loại xe (`XE_MAY`, `O_TO`, `XE_DIEN`) / trạng thái (`DANG_GUI`, `DA_HUY`).
- **Thì** hệ thống trả về danh sách phương tiện khớp điều kiện kèm căn hộ, mã hộ, loại xe, biển số, ngày bắt đầu và trạng thái gửi xe.

---

## US-N4-02: Đăng ký phương tiện mới cho hộ khẩu
**Story:** Là Kế toán, tôi muốn đăng ký phương tiện mới cho hộ khẩu để ghi nhận xe gửi và làm căn cứ tính phí theo xe ở các đợt thu.

**Tiêu chí chấp nhận:**
- **Cho trước** Kế toán mở biểu mẫu đăng ký phương tiện mới và chọn hộ khẩu đang hiệu lực (`HIEU_LUC`).
- **Khi** chọn loại xe (`XE_MAY`, `O_TO`, `XE_DIEN`), nhập biển số hợp lệ và ngày bắt đầu gửi rồi xác nhận lưu.
- **Thì** hệ thống tạo phương tiện ở trạng thái `DANG_GUI` mà không trùng biển số đang gửi hợp lệ, đồng thời ghi nhận audit log.

---

## US-N4-03: Ngưng gửi / hủy đăng ký phương tiện
**Story:** Là Kế toán, tôi muốn chuyển trạng thái phương tiện sang đã hủy khi hộ ngưng gửi xe để không tính phí cho các kỳ tiếp theo nhưng vẫn giữ lịch sử.

**Tiêu chí chấp nhận:**
- **Cho trước** phương tiện đang ở trạng thái `DANG_GUI` trên danh sách phương tiện.
- **Khi** Kế toán chọn thao tác ngưng gửi và xác nhận qua hộp thoại xác nhận.
- **Thì** hệ thống chuyển trạng thái phương tiện sang `DA_HUY` (không xóa vật lý khỏi cơ sở dữ liệu) và cập nhật lại danh sách hiển thị.

---

## US-N4-04: Nhập hoặc cập nhật chỉ số dịch vụ theo căn hộ và kỳ tháng
**Story:** Là Kế toán, tôi muốn nhập hoặc cập nhật chỉ số điện, nước và gói Internet cho từng căn hộ theo kỳ tháng để có số liệu tính tiền theo chỉ số chính xác.

**Tiêu chí chấp nhận:**
- **Cho trước** Kế toán mở biểu mẫu nhập/cập nhật chỉ số dịch vụ (`UC12`) và chọn căn hộ, kỳ tháng (`YYYY-MM`) cùng loại dịch vụ (`DIEN`, `NUOC`, `INTERNET`).
- **Khi** nhập chỉ số cũ (`>= 0`), chỉ số mới (`>= chi_so_cu`) hoặc ghi chú gói Internet và lưu.
- **Thì** hệ thống tạo mới hoặc cập nhật bản ghi chỉ số theo `(can_ho_id, ky_thang, loai_dich_vu)` và tính đúng lượng tiêu thụ (`chi_so_moi - chi_so_cu`).

---

## US-N4-05: Tải mẫu và nhập hàng loạt chỉ số dịch vụ từ Excel
**Story:** Là Kế toán, tôi muốn tải tệp Excel mẫu, chạy kiểm tra trước (`dry_run`) và nhập hàng loạt chỉ số điện, nước, Internet từ BQL để tiết kiệm thời gian nhập liệu từng căn.

**Tiêu chí chấp nhận:**
- **Cho trước** Kế toán tải tệp Excel mẫu chỉ số dịch vụ và chọn tệp `.xlsx` hợp lệ trên màn hình nhập từ Excel.
- **Khi** bấm **Kiểm tra dữ liệu trước** (`dry_run=true`).
- **Thì** hệ thống rà soát từng dòng (mã căn hộ tồn tại, định dạng kỳ `YYYY-MM`, loại dịch vụ hợp lệ, điều kiện chỉ số) và hiển thị báo cáo/lỗi mà chưa ghi vào dữ liệu chính thức; khi bấm **Xác nhận nhập dữ liệu** (`dry_run=false`) với tệp hợp lệ, hệ thống ghi nhận dữ liệu vào cơ sở dữ liệu.

---

## US-N4-06: Nhập hàng loạt phương tiện từ Excel
**Story:** Là Kế toán, tôi muốn nhập danh sách phương tiện từ tệp Excel do BQL cung cấp kèm bước kiểm tra trước (`dry_run`) để cập nhật dữ liệu xe nhanh và hạn chế sai sót.

**Tiêu chí chấp nhận:**
- **Cho trước** Kế toán chọn tệp Excel phương tiện (`.xlsx`) trong modal nhập phương tiện từ Excel.
- **Khi** thực hiện chạy thử (`dry_run=true`) hoặc xác nhận nhập (`dry_run=false`).
- **Thì** hệ thống kiểm tra hợp lệ từng dòng, báo cáo số dòng hợp lệ/lỗi theo dòng và cột, và chỉ ghi chính thức khi xác nhận nhập không có lỗi chặn.

---

## US-N4-07: Nhập công nợ tồn đầu kỳ trước Go-live từ Excel
**Story:** Là Kế toán, tôi muốn nhập công nợ tồn đầu kỳ từ tệp Excel trước thời điểm Go-live để ghi nhận đầy đủ nợ cũ của từng hộ gia đình vào hệ thống.

**Tiêu chí chấp nhận:**
- **Cho trước** tệp Excel công nợ tồn đầu kỳ gồm mã căn hộ, mã hộ khẩu, số tiền tồn nợ (VNĐ), ngày chốt sổ và diễn giải tùy chọn (`UC20`).
- **Khi** hệ thống kiểm tra dữ liệu (số tiền không âm, ngày chốt sổ hợp lệ, đối chiếu mã hộ khẩu tồn tại và lọc các dòng có số tiền tồn nợ `> 0`).
- **Thì** ở chế độ chạy thử hệ thống chỉ báo cáo kết quả/lỗi; khi xác nhận nhập không có lỗi, hệ thống tìm hoặc tạo khoản thu `"Công nợ tồn đầu kỳ"`, tạo đợt thu `"Công nợ tồn đầu kỳ trước Go-live"` theo tháng của ngày chốt sổ và sinh công nợ ở trạng thái chưa nộp cho từng hộ khẩu.

---

## US-N4-08: Đảm bảo phân quyền và kiểm tra dữ liệu đầu vào cho luồng phương tiện, chỉ số & import
**Story:** Là Quản trị viên, tôi muốn hệ thống áp dụng phân quyền theo vai trò và từ chối dữ liệu/truy cập không hợp lệ để bảo vệ tính toàn vẹn dữ liệu tài chính và dân cư.

**Tiêu chí chấp nhận:**
- **Cho trước** người dùng truy cập API/chức năng của phân hệ hoặc gửi tệp Excel/dữ liệu có giá trị không hợp lệ (như chỉ số âm, `chi_so_moi < chi_so_cu`, số tiền tồn nợ âm hoặc ngày sai định dạng).
- **Khi** yêu cầu được gửi tới hệ thống.
- **Thì** người dùng thiếu quyền bị từ chối theo chính sách phân quyền (`403` / ẩn thao tác), còn dữ liệu lỗi bị báo lỗi chi tiết và không làm hỏng dữ liệu hiện có.
