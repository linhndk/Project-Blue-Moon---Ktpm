# UI test case – Phần 1: Đăng nhập & Quản trị hệ thống

> Người viết: **Nguyễn Văn Lưu (Người 1)** · Kiểm thử thủ công trên giao diện React/Vite (antd).
> Phạm vi 5 màn hình: trang Đăng nhập (`frontend/src/features/auth/LoginPage.tsx`), khung trang Quản trị + tab Nhật ký hoạt động (`frontend/src/features/admin/AdminPage.tsx`), tab Tài khoản nội bộ (`AdminUsersTab.tsx`), tab Phân quyền theo vai trò (`AdminPoliciesTab.tsx`), tab Cài đặt hệ thống (`AdminSettingsTab.tsx`).
> Cột **Kết quả thực tế / Đạt?** điền khi chạy được app. Hiện nhóm **chưa dựng được app** (repo nhóm mới chép một phần mã nguồn) nên toàn bộ ghi "Chưa chạy – app chưa dựng được trong môi trường nhóm" và "Chờ chạy"; cột Kết quả mong đợi được suy ra từ việc đọc code.
> Tài khoản dùng trong các bước: ADMIN `admin@bluemoon-fms.local` / `BlueMoon@Admin2026!` (seed), TO_TRUONG `totruong@bluemoon-fms.local`, KE_TOAN `ketoan@bluemoon-fms.local` / `UserPass123`.

## 1. Trang Đăng nhập – `LoginPage.tsx`

| Mã | Màn hình | Các bước bấm | Dữ liệu | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-N1-01 | Đăng nhập | Mở `/login` khi chưa đăng nhập | — | Thẻ đăng nhập rộng 420px giữa màn hình nền xanh nhạt; tiêu đề lấy `building_name` ("Chung cư BlueMoon"), phụ đề lấy `app_subtitle` ("Hệ thống Quản lý Thu phí & Dân cư"); có ô Email, ô Mật khẩu và nút "Đăng nhập" | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-02 | Đăng nhập | Xem 2 ô nhập | — | Ô Email có placeholder lấy từ cấu hình `login_email_placeholder` (mặc định `email@example.com`); ô Mật khẩu ẩn ký tự, placeholder `••••••••` | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-03 | Đăng nhập | Bấm "Đăng nhập" khi để trống cả 2 ô | email = "", password = "" | Hiện lỗi ngay dưới ô: "Vui lòng nhập email." và "Vui lòng nhập mật khẩu."; **không** gửi request nào (không có Alert đỏ) | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-04 | Đăng nhập | Nhập email đúng, mật khẩu sai, bấm "Đăng nhập" | `admin@bluemoon-fms.local` / `SaiMatKhau1` | Alert đỏ phía trên form: "Email hoặc mật khẩu không đúng." (HTTP 401); nút Đăng nhập hết trạng thái loading | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-05 | Đăng nhập | Nhập email không tồn tại | `khongco@bluemoon-fms.local` / `UserPass123` | Vẫn là "Email hoặc mật khẩu không đúng." — không tiết lộ email có tồn tại hay không | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-06 | Đăng nhập | Bấm "Đăng nhập" sai mật khẩu 5 lần liên tiếp | `ketoan@bluemoon-fms.local` / `WrongPass1` ×5 | 4 lần đầu: "Email hoặc mật khẩu không đúng."; lần thứ 5: "Tài khoản tạm khóa 15 phút do đăng nhập sai quá 5 lần." (HTTP 403) | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-07 | Đăng nhập | Nhập đúng tài khoản, bấm "Đăng nhập" | `admin@bluemoon-fms.local` / `BlueMoon@Admin2026!` | Nhận `access_token`, lưu `bm_access_token` và `bm_user` vào `sessionStorage`, chuyển ngay về `/` (Tổng quan); góc phải hiện họ tên "Quản trị viên Hệ thống" + nhãn vai trò "Quản trị viên" | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-08 | Đăng nhập | Đăng nhập tài khoản đã bị ADMIN khóa | `ketoan@bluemoon-fms.local` / `UserPass123` (đã tắt công tắc Hoạt động) | Alert đỏ: "Tài khoản đã bị khóa. Vui lòng liên hệ Quản trị viên." (HTTP 403), không vào được hệ thống | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-09 | Đăng nhập | Tắt backend rồi bấm "Đăng nhập" | `admin@bluemoon-fms.local` / `BlueMoon@Admin2026!` | Alert đỏ: "Không thể kết nối tới máy chủ. Vui lòng thử lại." | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |

## 2. Khung trang Quản trị + tab Nhật ký hoạt động – `AdminPage.tsx`

| Mã | Màn hình | Các bước bấm | Dữ liệu | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-N1-10 | Quản trị – khung trang | Đăng nhập ADMIN → menu "Quản trị Hệ thống" | — | Tiêu đề "Quản trị Hệ thống &amp; Phân quyền"; thanh tab có đúng 4 tab theo thứ tự: Tài khoản nội bộ, Phân quyền theo vai trò, Nhật ký hoạt động, Cài đặt hệ thống; mặc định mở tab "Tài khoản nội bộ" | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-11 | Quản trị – khung trang | Bấm nút "Bảng điều khiển hệ thống" | `grafana_url` = `/grafana/` | Mở tab trình duyệt mới tới `/grafana/` | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-12 | Quản trị – khung trang | Bấm nút "Bảng điều khiển hệ thống" khi cấu hình chứa giá trị nguy hiểm | `grafana_url` = `javascript:alert(1)` | Nút trỏ về `/grafana/` (giao diện chỉ chấp nhận path nội bộ bắt đầu bằng một dấu `/` hoặc URL `http(s)://`), không thực thi mã | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-13 | Quản trị – khung trang | Xem menu trái khi đang là ADMIN | — | Menu chỉ có "Tổng quan" và "Quản trị Hệ thống"; **không** có "Hộ khẩu & Căn hộ", "Tạm trú / Tạm vắng", "Thu phí & Phiếu thu" | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-14 | Quản trị – khung trang | Đăng nhập TO_TRUONG (hoặc KE_TOAN) rồi gõ thẳng `/quan-tri` | `totruong@bluemoon-fms.local` / `UserPass123` | Trang 403 "Không có quyền truy cập", phụ đề "Tài khoản hiện tại không được phân quyền truy cập trang này.", có nút "Về trang Tổng quan"; menu cũng không có mục Quản trị Hệ thống | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-15 | Quản trị – khung trang | Chưa đăng nhập, mở `/quan-tri` | — | Tự chuyển về `/login` (không hiện nội dung quản trị) | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-16 | Quản trị – Nhật ký hoạt động | Chọn tab "Nhật ký hoạt động" | — | Bảng 5 cột: Thời điểm (định dạng dd/MM/yyyy), Hành động (nhãn màu: Đăng nhập / Đăng xuất / Tạo mới / Cập nhật / Hủy bỏ), Đối tượng ("Tài khoản (8 ký tự…)" …), Địa chỉ IP (trống hiện "—"), Chi tiết (ghép tối đa 4 cặp "Nhãn: giá trị" cách nhau bằng "•", trống hiện "—") | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-17 | Quản trị – Nhật ký hoạt động | Đăng xuất rồi đăng nhập lại, mở lại tab, tìm bản ghi đăng nhập | — | Sau mỗi lần đăng nhập/đăng xuất có thêm dòng tương ứng; cột Chi tiết chỉ hiện "Email: …", **không** hiện số CCCD đầy đủ (đã che dạng `********2345`) | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |

## 3. Tab Tài khoản nội bộ – `AdminUsersTab.tsx`

| Mã | Màn hình | Các bước bấm | Dữ liệu | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-N1-18 | Quản trị – Tài khoản nội bộ | Chọn tab "Tài khoản nội bộ" | — | Nút "Thêm tài khoản" + bảng 4 cột Email / Họ tên / Vai trò / Hoạt động; cột Vai trò là ô chọn hiện "Quản trị viên", "Tổ trưởng dân phố", "Kế toán BQT"; cột Hoạt động là công tắc | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-19 | Quản trị – Tài khoản nội bộ | Bấm "Thêm tài khoản"; xem hộp thoại; bấm Hủy | — | Hộp thoại "Tạo tài khoản mới" có 4 ô: Email, Họ và tên, Vai trò, Mật khẩu (tối thiểu 8 ký tự); bấm Hủy → hộp thoại đóng, **không** có request tạo tài khoản | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-20 | Quản trị – Tài khoản nội bộ | Điền đủ 4 ô hợp lệ, bấm OK | `banquanly@bluemoon-fms.local` / `Nguyễn Văn B` / KE_TOAN / `UserPass123` | HTTP 201; toast xanh "Đã tạo tài khoản."; hộp thoại đóng và form xóa trắng; bảng có thêm dòng mới; tab Nhật ký có bản ghi "Tạo mới" | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-21 | Quản trị – Tài khoản nội bộ | Nhập Email sai định dạng, bấm OK | `abc` | Báo lỗi kiểu email ngay dưới ô, **không** gửi request | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-22 | Quản trị – Tài khoản nội bộ | Để trống "Họ và tên" và "Vai trò", bấm OK | Email hợp lệ, mật khẩu `UserPass123` | Báo lỗi bắt buộc ở 2 ô, **không** gửi request | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-23 | Quản trị – Tài khoản nội bộ | Nhập mật khẩu 7 ký tự, bấm OK | `UserPas` | Báo lỗi "tối thiểu 8 ký tự" (ràng buộc `min: 8`), **không** gửi request | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-24 | Quản trị – Tài khoản nội bộ | Nhập mật khẩu 8 ký tự nhưng không có chữ hoa, bấm OK | `matkhau1` | Request vẫn được gửi; server trả 422, hiện message lỗi "Mật khẩu phải bao gồm chữ hoa, chữ thường và chữ số."; hộp thoại vẫn mở để sửa | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-25 | Quản trị – Tài khoản nội bộ | Tạo tài khoản với email đã tồn tại | `admin@bluemoon-fms.local` | Message lỗi "Email 'admin@bluemoon-fms.local' đã tồn tại trong hệ thống." (HTTP 409); bảng không thêm dòng | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-26 | Quản trị – Tài khoản nội bộ | Đổi ô chọn Vai trò của dòng `banquanly@bluemoon-fms.local` sang "Tổ trưởng dân phố" | TO_TRUONG | Gửi `PATCH /api/v1/admin/users/{id}`; toast "Đã cập nhật tài khoản."; nhãn vai trò đổi; phiên đang mở của tài khoản đó bị thu hồi (người đó phải đăng nhập lại); nhật ký ghi "Cập nhật" kèm Vai trò cũ / Vai trò mới | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-27 | Quản trị – Tài khoản nội bộ | Tắt công tắc "Hoạt động" của một tài khoản, sau đó bật lại | `ketoan@bluemoon-fms.local` | Tắt: toast "Đã cập nhật tài khoản.", tài khoản bị khóa và đăng nhập bị chặn ("Tài khoản đã bị khóa. Vui lòng liên hệ Quản trị viên."). Bật: đăng nhập được trở lại, số lần đăng nhập sai được đặt lại 0 | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |

## 4. Tab Phân quyền theo vai trò – `AdminPoliciesTab.tsx`

| Mã | Màn hình | Các bước bấm | Dữ liệu | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-N1-28 | Quản trị – Phân quyền | Chọn tab "Phân quyền theo vai trò" | — | Nút "Thêm quy tắc phân quyền" + bảng 4 cột Vai trò (nhãn màu) / Đường dẫn API / Phương thức / Xóa; mỗi dòng có nút xóa màu đỏ | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-29 | Quản trị – Phân quyền | Bấm "Thêm quy tắc phân quyền", chọn vai trò + đường dẫn + phương thức, bấm OK | TO_TRUONG / `/api/v1/ho-khau/*` / GET | Toast "Đã thêm quy tắc phân quyền."; dòng mới xuất hiện trong bảng; tài khoản Tổ trưởng gọi được `GET /api/v1/ho-khau/{id}` | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-30 | Quản trị – Phân quyền | Bỏ trống "Đường dẫn API", bấm OK | Vai trò TO_TRUONG, phương thức GET | Báo lỗi bắt buộc, **không** gửi request | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-31 | Quản trị – Phân quyền | Thêm lại đúng quy tắc vừa tạo ở UI-N1-29 | TO_TRUONG / `/api/v1/ho-khau/*` / GET | Server trả `{"added": false}`; giao diện vẫn hiện toast "Đã thêm quy tắc phân quyền." và bảng **không** thêm dòng thứ hai (chưa phân biệt được trường hợp trùng quy tắc — điểm cần cải thiện) | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-32 | Quản trị – Phân quyền | Bấm nút xóa ở một dòng, rồi bấm Hủy trong hộp xác nhận | — | Hộp xác nhận "Xóa quy tắc này?"; bấm Hủy → đóng hộp, dòng vẫn còn, không gửi request | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-33 | Quản trị – Phân quyền | Bấm nút xóa và xác nhận | Quy tắc TO_TRUONG / `/api/v1/ho-khau/*` / GET | Toast "Đã xóa quy tắc phân quyền.", dòng biến mất; tài khoản Tổ trưởng gọi API đó nhận 403; nhật ký ghi "Cập nhật" cho `CASBIN_RULE` | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |

## 5. Tab Cài đặt hệ thống – `AdminSettingsTab.tsx`

| Mã | Màn hình | Các bước bấm | Dữ liệu | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|---|---|
| UI-N1-34 | Quản trị – Cài đặt | Chọn tab "Cài đặt hệ thống" | — | Form chia 3 nhóm: "Thông tin tòa nhà &amp; Báo cáo", "Email nhắc nợ &amp; Vận hành", "Gợi ý nhập liệu &amp; Mẫu Excel"; mọi ô được nạp giá trị hiện tại từ `GET /api/v1/admin/settings`; cuối form có nút "Lưu cấu hình hệ thống" | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-35 | Quản trị – Cài đặt | Sửa ô "Tên tòa nhà / chung cư" rồi bấm "Lưu cấu hình hệ thống" | "Chung cư Sunrise" | Toast "Đã lưu cấu hình hệ thống."; tiêu đề trang Đăng nhập và thanh tiêu đề đổi thành "Chung cư Sunrise" (cấu hình công khai được nạp lại) | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-36 | Quản trị – Cài đặt | Xóa trắng ô bắt buộc (Tên tòa nhà) rồi bấm Lưu | "" | Báo lỗi bắt buộc ngay dưới ô, **không** gửi request | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-37 | Quản trị – Cài đặt | Nhập "Cổng SMTP" không phải số rồi bấm Lưu | `abc` | Server trả 422, message lỗi "Cấu hình 'smtp_port' phải là số nguyên dương."; giá trị cũ trong CSDL không đổi | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-38 | Quản trị – Cài đặt | Nhập "Email người gửi" sai định dạng rồi bấm Lưu | `abc` | Báo lỗi kiểu email ngay trên ô, **không** gửi request; nếu nhập `a@b` (qua được form) thì server trả "Địa chỉ email người gửi không hợp lệ." | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-39 | Quản trị – Cài đặt | Nhập "Đường dẫn bảng điều khiển giám sát", lần lượt bấm Lưu với 2 giá trị | `//evil.example/grafana` rồi `/grafana/` | Giá trị `//evil.example/grafana` → message lỗi "Đường dẫn giám sát nội bộ không được bắt đầu bằng '//'."; giá trị `/grafana/` → lưu thành công | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |
| UI-N1-40 | Quản trị – Cài đặt | Tắt công tắc "Kèm dòng dữ liệu ví dụ khi tải tệp Excel mẫu" rồi bấm Lưu, sau đó tải tệp Excel mẫu | công tắc = tắt | Cấu hình lưu giá trị `false`; tệp Excel mẫu tải về chỉ còn dòng tiêu đề, không có dòng dữ liệu ví dụ; bật lại thì có dòng ví dụ | Chưa chạy – app chưa dựng được trong môi trường nhóm | Chờ chạy |

**Tổng:** 40 ca / 5 màn hình — Đăng nhập 9 ca, Khung trang Quản trị + Nhật ký 8 ca, Tài khoản nội bộ 10 ca, Phân quyền 6 ca, Cài đặt hệ thống 7 ca (mỗi màn hình ≥ 5 ca). Đã chạy: 0 · Đạt: 0 · Chưa chạy: 40.
