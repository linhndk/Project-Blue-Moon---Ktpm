# User Stories – Phần Dân cư (Căn hộ, Hộ khẩu, Nhân khẩu)

> Người viết: **Linh (Người 2)** · Liên quan: UC04, UC05, UC07 (D02), PBI-04, PBI-05, PBI-07
> Mẫu: *Là <vai trò>, tôi muốn <việc> để <lợi ích>* + tiêu chí chấp nhận *Cho trước / Khi / Thì*.

---

### US-N2-01 – Thêm căn hộ
**Là** Tổ trưởng, **tôi muốn** thêm căn hộ mới (mã, tầng, diện tích) **để** có danh sách căn hộ làm cơ sở lập hộ khẩu và tính phí theo m².
- Cho trước mã căn hộ chưa tồn tại, tầng > 0, diện tích > 0 · Khi bấm Lưu · Thì căn hộ được tạo với trạng thái **Trống**.
- Cho trước mã căn hộ đã tồn tại · Khi bấm Lưu · Thì báo lỗi "Mã căn hộ đã tồn tại" (409).
- Cho trước tầng ≤ 0 hoặc diện tích ≤ 0 · Khi bấm Lưu · Thì báo lỗi dữ liệu không hợp lệ.
*API:* `POST /api/v1/can-ho`

### US-N2-02 – Xem danh sách căn hộ
**Là** Tổ trưởng hoặc Kế toán, **tôi muốn** xem và lọc danh sách căn hộ theo trạng thái (Trống / Đang ở) **để** biết căn nào còn trống.
- Khi chọn lọc "Trống" · Thì chỉ hiện các căn hộ chưa có hộ khẩu hiệu lực.
- Cho trước tôi đăng nhập là ADMIN · Khi gọi danh sách · Thì bị từ chối (403).
*API:* `GET /api/v1/can-ho`

### US-N2-03 – Lập hộ khẩu mới kèm chủ hộ
**Là** Tổ trưởng, **tôi muốn** lập hộ khẩu cho một căn hộ trống, nhập luôn thông tin chủ hộ **để** hộ có đầu mối quản lý và đóng phí ngay từ đầu.
- Cho trước căn hộ đang Trống · Khi lập hộ · Thì mã hộ tự sinh `HK-<mã căn hộ>`, chủ hộ được tạo là nhân khẩu Thường trú, căn hộ chuyển "Đang ở", lịch sử ghi "LAP_MOI".
- Cho trước căn hộ đã có hộ hiệu lực · Khi lập hộ · Thì báo lỗi theo BR01 (409).
- Cho trước CCCD chủ hộ trùng với một người đang cư trú · Khi lập hộ · Thì báo lỗi "Số CCCD đã tồn tại".
*API:* `POST /api/v1/ho-khau`

### US-N2-04 – Tra cứu hộ khẩu
**Là** Tổ trưởng hoặc Kế toán, **tôi muốn** tìm hộ khẩu theo mã hộ, căn hộ hoặc tên chủ hộ, có phân trang **để** tìm nhanh hộ cần xử lý.
- Khi nhập "A101" · Thì hiện hộ của căn hộ A101.
- Khi danh sách hơn 1 trang · Thì có phân trang, hiển thị tổng số hộ.
*API:* `GET /api/v1/ho-khau`

### US-N2-05 – Xem chi tiết hộ và lịch sử biến động
**Là** Tổ trưởng, **tôi muốn** xem chi tiết một hộ gồm danh sách nhân khẩu và lịch sử biến động **để** nắm toàn bộ thông tin hộ.
- Khi mở chi tiết hộ · Thì thấy 2 tab "Nhân khẩu (n)" và "Lịch sử biến động (n)".
- Cho trước tôi là Tổ trưởng · Thì thấy đủ 12 số CCCD; cho trước tôi là Kế toán · Thì CCCD hiển thị dạng `********2345`.
*API:* `GET /api/v1/ho-khau/{id}`

### US-N2-06 – Đổi chủ hộ
**Là** Tổ trưởng, **tôi muốn** đổi chủ hộ sang một thành viên khác trong hộ **để** cập nhật khi chủ hộ cũ chuyển đi hoặc qua đời.
- Cho trước người mới thuộc hộ và đang cư trú · Khi xác nhận · Thì chủ hộ được đổi, lịch sử ghi "DOI_CHU_HO" kèm lý do.
- Cho trước người được chọn không thuộc hộ hoặc đã chuyển đi · Khi xác nhận · Thì báo lỗi.
*API:* `POST /api/v1/ho-khau/{id}/doi-chu-ho`

### US-N2-07 – Tách hộ
**Là** Tổ trưởng, **tôi muốn** tách một số thành viên sang hộ mới ở căn hộ đang trống **để** phản ánh việc một gia đình con ra ở riêng.
- Cho trước căn hộ đích Trống, danh sách tách có chủ hộ mới · Khi xác nhận · Thì tạo hộ mới, chuyển các nhân khẩu sang, hộ cũ ghi "TACH_HO", hộ mới ghi "LAP_MOI".
- Cho trước căn hộ đích đã có hộ hiệu lực · Thì báo lỗi BR01.
- Cho trước danh sách tách không chứa chủ hộ mới · Thì báo lỗi.
*API:* `POST /api/v1/ho-khau/{id}/tach-ho`

### US-N2-08 – Thêm nhân khẩu vào hộ
**Là** Tổ trưởng, **tôi muốn** thêm nhân khẩu (họ tên, ngày sinh, giới tính, CCCD, quan hệ với chủ hộ, email) vào một hộ **để** quản lý đủ thành viên.
- Cho trước dữ liệu hợp lệ · Khi lưu · Thì nhân khẩu được thêm, CCCD được lưu mã hóa.
- Cho trước trẻ em chưa có CCCD · Khi để trống CCCD · Thì vẫn lưu được.
- Cho trước CCCD không đủ 12 số, ngày sinh ở tương lai hoặc họ tên < 2 ký tự · Thì báo lỗi.
*API:* `POST /api/v1/nhan-khau`

### US-N2-09 – Chuyển đi / khai tử nhân khẩu (không xóa)
**Là** Tổ trưởng, **tôi muốn** đổi trạng thái nhân khẩu sang "Đã chuyển đi" hoặc "Đã mất" kèm lý do **để** giữ lại lịch sử thay vì xóa (BR05).
- Khi đổi trạng thái kèm lý do · Thì nhân khẩu vẫn còn trong hệ thống với trạng thái mới.
- Cho trước nhân khẩu là chủ hộ hiện tại · Khi đổi sang Đã chuyển đi / Đã mất · Thì báo lỗi "Vui lòng đổi chủ hộ trước" (BR02/BR05).
*API:* `PATCH /api/v1/nhan-khau/{id}`

### US-N2-10 – Tra cứu nhân khẩu
**Là** Tổ trưởng, **tôi muốn** tìm nhân khẩu theo họ tên, 4 số cuối CCCD, căn hộ hoặc mã hộ và lọc theo trạng thái cư trú **để** tra cứu nhanh (UC07).
- Khi nhập 4 số cuối CCCD "2345" · Thì hiện đúng người có CCCD kết thúc bằng 2345.
- Khi lọc "Tạm vắng" · Thì chỉ hiện người đang tạm vắng.
*API:* `GET /api/v1/nhan-khau`

### US-N2-11 – Phân quyền theo vai trò
**Là** Ban quản trị, **tôi muốn** chỉ Tổ trưởng được thay đổi hộ khẩu / nhân khẩu **để** đúng nguyên tắc phân tách nhiệm vụ (BR06).
- Cho trước Kế toán · Khi gọi API thêm / sửa hộ khẩu · Thì bị 403.
- Cho trước Kế toán · Thì vẫn thấy menu "Hộ khẩu & Căn hộ" để tra cứu hộ khẩu, nhưng không có nút thao tác, không có tab "Tra cứu Nhân khẩu", API thêm/sửa trả 403 và CCCD bị che.
- Cho trước ADMIN · Thì không thấy menu "Hộ khẩu & Căn hộ".

---
**Tổng:** 11 user story · bao phủ 11/11 endpoint phần Dân cư.
