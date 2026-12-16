# User Stories – Phần Nền tảng, Đăng nhập & Phân quyền

> Người viết: **Nguyễn Văn Lưu (Người 1)** · Liên quan: UC01, UC02, UC03, UC18 (D02), PBI-01, PBI-02, PBI-03, PBI-18
> Mẫu: *Là <vai trò>, tôi muốn <việc> để <lợi ích>* + tiêu chí chấp nhận *Cho trước / Khi / Thì*.

---

### US-N1-01 – Đăng nhập hệ thống
**Là** cán bộ nội bộ (ADMIN, Tổ trưởng hoặc Kế toán), **tôi muốn** đăng nhập bằng email và mật khẩu **để** vào đúng phần việc của mình mà không dùng chung tài khoản.
- Cho trước tài khoản có `is_active = TRUE` và mật khẩu đúng · Khi bấm **Đăng nhập** · Thì nhận JWT, hệ thống tạo bản ghi `PHIEN_DANG_NHAP` (jti, `expires_at` = hiện tại + 12 giờ), đặt lại `failed_attempts = 0`, ghi nhật ký `LOGIN` và chuyển về trang Tổng quan.
- Cho trước tôi đang ở trang đăng nhập · Thì tên tòa nhà, phụ đề và gợi ý email lấy từ `GET /api/v1/system/config` (không cần token).
- Cho trước tôi bỏ trống email hoặc mật khẩu · Khi bấm Đăng nhập · Thì form báo "Vui lòng nhập email." / "Vui lòng nhập mật khẩu." và không gọi API.
*API:* `POST /api/v1/auth/jwt/login`

### US-N1-02 – Báo lỗi đăng nhập và khóa tạm 15 phút
**Là** cán bộ nội bộ, **tôi muốn** biết rõ vì sao không đăng nhập được **để** không phải đoán và không bị thử mật khẩu vô hạn.
- Cho trước mật khẩu sai · Khi bấm Đăng nhập · Thì nhận HTTP 401 và khung đỏ "Email hoặc mật khẩu không đúng.", `failed_attempts` tăng thêm 1.
- Cho trước đã sai 5 lần liên tiếp · Khi đăng nhập tiếp · Thì nhận HTTP 403 "Tài khoản tạm khóa 15 phút do đăng nhập sai quá 5 lần." và `locked_until` = hiện tại + 15 phút.
- Cho trước tài khoản đã bị ADMIN khóa · Khi đăng nhập · Thì nhận HTTP 403 "Tài khoản đã bị khóa. Vui lòng liên hệ Quản trị viên.".
*API:* `POST /api/v1/auth/jwt/login`

### US-N1-03 – Phiên tự kết thúc khi bỏ máy
**Là** Ban quản trị, **tôi muốn** phiên làm việc tự đóng khi máy bị bỏ quên **để** người khác không dùng được tài khoản của cán bộ (NFR01).
- Cho trước tôi đã đăng nhập và không thao tác 28 phút · Thì hiện hộp thoại "Sắp hết phiên làm việc" với nút "Tiếp tục làm việc".
- Cho trước không thao tác đủ 30 phút · Thì giao diện tự gọi `POST /api/v1/auth/logout` và quay về `/login`.
- Cho trước phiên đã quá 30 phút không thao tác hoặc đã bị thu hồi · Khi gọi bất kỳ API nào · Thì nhận HTTP 401 "Phiên làm việc đã hết hạn do không thao tác hoặc bị thu hồi.".
*API:* `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`

### US-N1-04 – Đăng xuất thu hồi phiên ngay
**Là** cán bộ nội bộ, **tôi muốn** đăng xuất và phiên bị hủy ngay lập tức **để** token còn trong máy cũng không dùng lại được.
- Cho trước đang có phiên hợp lệ · Khi bấm **Đăng xuất** · Thì nhận HTTP 204, `PHIEN_DANG_NHAP.revoked_at` được ghi và nhật ký ghi `LOGOUT` cho `PHIEN_DANG_NHAP:<jti>`.
- Cho trước token của phiên vừa đăng xuất · Khi gọi `GET /api/v1/auth/me` · Thì nhận HTTP 401.
- Cho trước mạng lỗi khi gọi logout · Thì giao diện vẫn xóa phiên cục bộ và quay về `/login`.
*API:* `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`

### US-N1-05 – Đổi mật khẩu
**Là** cán bộ nội bộ, **tôi muốn** tự đổi mật khẩu của mình **để** không phải nhờ Quản trị viên mỗi lần nghi ngờ bị lộ.
- Cho trước mật khẩu cũ đúng và mật khẩu mới ≥ 8 ký tự gồm chữ hoa, chữ thường, chữ số · Khi bấm **Xác nhận đổi** · Thì nhận HTTP 204, mật khẩu lưu dạng Argon2, mọi phiên của tôi bị thu hồi, nhật ký ghi `UPDATE TAI_KHOAN:<id>` với `{"action": "CHANGE_PASSWORD"}`.
- Cho trước mật khẩu cũ sai · Khi xác nhận · Thì nhận HTTP 422 "Mật khẩu hiện tại không đúng.".
- Cho trước mật khẩu mới là "weakpass" · Khi xác nhận · Thì nhận HTTP 422 "Mật khẩu phải bao gồm chữ hoa, chữ thường và chữ số.".
*API:* `POST /api/v1/auth/change-password`

### US-N1-06 – Thấy rõ mình đang là ai
**Là** cán bộ nội bộ, **tôi muốn** thấy họ tên và vai trò của mình trên thanh tiêu đề **để** biết mình đang thao tác với quyền nào.
- Cho trước vừa đăng nhập hoặc tải lại trang · Thì gọi `GET /api/v1/auth/me` và header hiện `ho_ten` kèm Tag vai trò "Quản trị viên" / "Tổ trưởng dân phố" / "Kế toán BQT".
- Cho trước token đã hết hạn hoặc bị thu hồi · Khi tải lại trang · Thì xóa phiên cục bộ và chuyển về `/login` thay vì hiện trang trắng.
*API:* `GET /api/v1/auth/me`

### US-N1-07 – Xem danh sách tài khoản cán bộ
**Là** Quản trị viên, **tôi muốn** xem toàn bộ tài khoản nội bộ kèm vai trò và trạng thái **để** biết ai đang dùng hệ thống.
- Cho trước tôi là ADMIN · Khi mở tab "Tài khoản nội bộ" · Thì thấy bảng 4 cột Email, Họ tên, Vai trò, Hoạt động, sắp theo email.
- Cho trước tôi là Tổ trưởng hoặc Kế toán · Khi gọi `GET /api/v1/admin/users` · Thì nhận HTTP 403 "Bạn không có quyền truy cập chức năng này theo chính sách PyCasbin.".
*API:* `GET /api/v1/admin/users`

### US-N1-08 – Tạo tài khoản cho cán bộ mới
**Là** Quản trị viên, **tôi muốn** tạo tài khoản kèm vai trò ngay khi thêm người **để** người mới dùng được hệ thống trong cùng một bước.
- Cho trước dữ liệu hợp lệ (email chưa dùng, họ tên ≥ 2 ký tự, mật khẩu mạnh, vai trò thuộc 3 mã cho phép) · Khi bấm Đồng ý trong hộp thoại "Tạo tài khoản mới" · Thì nhận HTTP 201, mật khẩu băm Argon2, quyền của vai trò được gán vào `CASBIN_RULE` và nhật ký ghi `CREATE TAI_KHOAN:<id>`.
- Cho trước email đã tồn tại · Khi lưu · Thì nhận HTTP 409 "Email '<email>' đã tồn tại trong hệ thống.".
- Cho trước vai trò ngoài ADMIN/TO_TRUONG/KE_TOAN hoặc mật khẩu yếu · Khi lưu · Thì nhận HTTP 422 "Vai trò không hợp lệ (chỉ chấp nhận ADMIN, TO_TRUONG, KE_TOAN)." hoặc lỗi độ mạnh mật khẩu.
*API:* `POST /api/v1/admin/users`

### US-N1-09 – Khóa và mở khóa tài khoản
**Là** Quản trị viên, **tôi muốn** khóa tài khoản của người đã nghỉ hoặc đang bị nghi ngờ **để** chặn truy cập ngay mà không mất dữ liệu.
- Cho trước tài khoản đang hoạt động · Khi tắt công tắc ở cột Hoạt động · Thì gọi `PATCH /api/v1/admin/users/{id}` với `is_active = false`, mọi phiên đang mở của người đó bị thu hồi, lần đăng nhập sau nhận HTTP 403.
- Cho trước tài khoản đang bị khóa (kể cả bị khóa do sai mật khẩu 5 lần) · Khi bật lại công tắc · Thì `is_active = true`, `failed_attempts = 0`, `locked_until = NULL` và người đó đăng nhập được ngay.
- Cho trước tôi không phải ADMIN · Khi gọi API này · Thì nhận HTTP 403 và nhật ký không có bản ghi mới.
*API:* `PATCH /api/v1/admin/users/{user_id}`

### US-N1-10 – Đổi vai trò của một tài khoản
**Là** Quản trị viên, **tôi muốn** đổi vai trò của một cán bộ **để** luân chuyển công việc mà không phải xóa và tạo lại tài khoản.
- Cho trước vai trò mới hợp lệ và khác vai trò hiện tại · Khi chọn trong ô Vai trò · Thì `TAI_KHOAN.vai_tro` đổi, nhóm quyền trong `CASBIN_RULE` được đồng bộ lại, phiên cũ bị thu hồi và nhật ký ghi `vai_tro_cu` / `vai_tro_moi`.
- Cho trước vai trò mới không hợp lệ · Khi lưu · Thì nhận HTTP 422 "Vai trò không hợp lệ." và dữ liệu không đổi.
- Cho trước người đó đang đăng nhập ở máy khác · Thì request kế tiếp của họ bị từ chối và phải đăng nhập lại.
*API:* `PATCH /api/v1/admin/users/{user_id}`

### US-N1-11 – Xem các quy tắc phân quyền
**Là** Quản trị viên, **tôi muốn** xem toàn bộ quy tắc "vai trò – đường dẫn API – phương thức" **để** kiểm tra ai được làm gì.
- Khi mở tab "Phân quyền theo vai trò" · Thì thấy bảng 4 cột Vai trò (có Tag màu), Đường dẫn API, Phương thức, Xóa.
- Cho trước hệ thống vừa cài mới · Thì danh sách có đúng 53 rule mặc định do `seed.py` nạp (ADMIN 9, TO_TRUONG 18, KE_TOAN 26).
*API:* `GET /api/v1/admin/casbin-policies`

### US-N1-12 – Thêm và xóa quy tắc phân quyền
**Là** Quản trị viên, **tôi muốn** thêm hoặc gỡ một quy tắc ngay trên giao diện **để** mở/đóng quyền của một chức năng mà không phải sửa mã nguồn.
- Cho trước quy tắc chưa tồn tại, ví dụ (TO_TRUONG, `/api/v1/ho-khau/*`, `GET`) · Khi lưu hộp thoại "Thêm quy tắc phân quyền" · Thì nhận HTTP 201 `{"added": true}`, quy tắc có hiệu lực ở request kế tiếp và nhật ký ghi `CREATE CASBIN_RULE`.
- Cho trước quy tắc đã tồn tại · Khi lưu · Thì nhận `{"added": false}` và bảng không có dòng mới.
- Cho trước bấm nút X và xác nhận "Xóa quy tắc này?" · Thì gửi `DELETE` kèm body `{sub, obj, act}`, nhận `{"removed": true}` và nhật ký ghi `UPDATE CASBIN_RULE`.
- Cho trước vai trò ngoài 3 mã cho phép · Thì nhận HTTP 422 "Vai trò chính sách phải là ADMIN, TO_TRUONG hoặc KE_TOAN.".
*API:* `POST /api/v1/admin/casbin-policies`, `DELETE /api/v1/admin/casbin-policies`

### US-N1-13 – Tra cứu nhật ký truy cập
**Là** Quản trị viên, **tôi muốn** tra cứu nhật ký thao tác có phân trang và lọc **để** trả lời được "ai đã sửa cái này, lúc nào, từ máy nào".
- Khi mở tab "Nhật ký hoạt động" · Thì thấy bảng Thời điểm, Hành động (Tag màu theo `AUDIT_ACTION_LABELS`), Đối tượng, Địa chỉ IP, Chi tiết, mới nhất ở trên, 20 dòng mỗi trang.
- Khi lọc `hanh_dong=LOGIN` · Thì chỉ hiện các lần đăng nhập; lọc `doi_tuong=TAI_KHOAN` · Thì hiện mọi bản ghi có đối tượng chứa chuỗi đó.
- Cho trước một bản ghi có CCCD hoặc mật khẩu trong dữ liệu thay đổi · Thì Chi tiết hiển thị dạng đã che `********2345` và `[REDACTED]`, không bao giờ là số CCCD đầy đủ.
- Cho trước tôi là Kế toán · Khi gọi API này · Thì nhận HTTP 403.
*API:* `GET /api/v1/admin/audit-logs`

### US-N1-14 – Cấu hình thông tin tòa nhà và vận hành
**Là** Quản trị viên, **tôi muốn** sửa tên tòa nhà, tên Ban quản trị, SMTP và các gợi ý nhập liệu trên giao diện **để** đổi thông tin một lần là áp dụng cho toàn hệ thống.
- Cho trước giá trị hợp lệ · Khi bấm **Lưu cấu hình hệ thống** · Thì nhận danh sách 16 khóa đã lưu, dữ liệu ghi vào bảng `CAU_HINH_HE_THONG` và nhật ký ghi `UPDATE CAU_HINH_HE_THONG` với danh sách khóa đã sửa.
- Cho trước cổng SMTP không phải số nguyên dương, email người gửi sai định dạng, `grafana_url` không phải `/path` nội bộ hoặc `http(s)://`, hay `include_template_samples` khác `true`/`false` · Khi lưu · Thì nhận HTTP 422 kèm thông báo đúng khóa bị sai.
- Cho trước tôi vừa đổi `building_name` · Khi mở lại trang đăng nhập ở cửa sổ ẩn danh · Thì tên mới hiện ngay qua `GET /api/v1/system/config`.
*API:* `GET /api/v1/admin/settings`, `PATCH /api/v1/admin/settings`, `GET /api/v1/system/config`

### US-N1-15 – Menu và trang bị chặn theo vai trò
**Là** Ban quản trị, **tôi muốn** giao diện chỉ hiện đúng chức năng của từng vai trò **để** người dùng không bị bấm vào chỗ họ không có quyền.
- Cho trước đăng nhập bằng ADMIN · Thì menu chỉ có "Tổng quan" và "Quản trị Hệ thống"; gõ tay `/ho-khau` thì hiện trang 403 "Không có quyền truy cập" kèm nút "Về trang Tổng quan".
- Cho trước đăng nhập bằng Tổ trưởng hoặc Kế toán · Thì không thấy menu "Quản trị Hệ thống" và vào `/quan-tri` bị chặn ở `RequireRole`.
- Cho trước chưa đăng nhập · Khi mở bất kỳ đường dẫn nội bộ · Thì bị đưa về `/login`.
*API:* dùng lại `GET /api/v1/auth/me`; quyền thật vẫn kiểm tra ở backend bằng PyCasbin (HTTP 403).

---
**Tổng:** 15 user story · bao phủ 14/14 endpoint phần nền tảng (4 xác thực, 3 tài khoản, 3 chính sách Casbin, 2 cấu hình quản trị, 1 cấu hình công khai, 1 nhật ký truy cập).
