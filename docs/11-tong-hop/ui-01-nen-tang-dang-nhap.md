# Tổng hợp giao diện – Phần Nền tảng, Đăng nhập & Phân quyền

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Mã nguồn: `frontend/src/features/auth/`, `frontend/src/features/admin/`, `frontend/src/shared/components/AppLayout.tsx`, `frontend/src/app/` · Wireframe: `docs/05-prototype/01-nen-tang-dang-nhap/`
> Ảnh chụp màn hình **chưa có**; cột "Ảnh" trỏ tới wireframe tương ứng trong thư mục prototype của phần này.

## 1. Bảng màn hình

| # | Tên màn hình / thành phần | File | Chức năng | Ảnh |
|---|---|---|---|---|
| 1 | Trang **Đăng nhập** | `frontend/src/features/auth/LoginPage.tsx` (+ `LoginPage.css`) | Thẻ đăng nhập giữa màn hình: tiêu đề `building_name`, phụ đề `app_subtitle`, ô Email (gợi ý `login_email_placeholder`), ô Mật khẩu, nút Đăng nhập. Hai ô bắt buộc, chặn tại chỗ nếu bỏ trống | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/01-dang-nhap.svg` |
| 2 | Trạng thái **Đăng nhập lỗi** | `frontend/src/features/auth/LoginPage.tsx` (khối `Alert` khi có `errorMsg`) | Hiện đúng `detail` backend trả: sai mật khẩu (401), tài khoản bị khóa / đang khóa tạm 15 phút (403), mất kết nối máy chủ. Nút chuyển sang loading, chống bấm hai lần | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/02-dang-nhap-loi.svg` |
| 3 | Hook xử lý đăng nhập (không phải màn hình) | `frontend/src/features/auth/useLoginAction.ts` | Gọi `POST /auth/jwt/login`, lưu `access_token` + user vào `sessionStorage` (`bm_access_token`, `bm_user`) rồi chuyển về `/` | — |
| 4 | Khung ứng dụng **AppLayout** (thanh trên + menu trái) | `frontend/src/shared/components/AppLayout.tsx` | Sidebar chọn menu **theo vai trò** (Tổng quan, Hộ khẩu & Căn hộ, Tạm trú/Tạm vắng, Thu phí & Phiếu thu, Quản trị Hệ thống); header hiện họ tên + Tag vai trò, 2 nút **Đổi mật khẩu** và **Đăng xuất** | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/03-quan-tri-nguoi-dung.svg` (khung chung của các màn 03–07) |
| 5 | Hộp thoại **Đổi mật khẩu** | `frontend/src/shared/components/AppLayout.tsx` | Nhập mật khẩu hiện tại + mật khẩu mới (≥ 8 ký tự); gọi `POST /auth/change-password`, thành công thì báo "Đổi mật khẩu thành công. Vui lòng đăng nhập lại." và đăng xuất | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/07-doi-mat-khau-khoa-tai-khoan.svg` |
| 6 | Trang **Quản trị Hệ thống & Phân quyền** (khung 4 tab) | `frontend/src/features/admin/AdminPage.tsx` | Tiêu đề trang, nút **Bảng điều khiển hệ thống** (mở Grafana theo `grafana_url`), 4 tab: Tài khoản nội bộ · Phân quyền theo vai trò · Nhật ký hoạt động · Cài đặt hệ thống | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/06-nhat-ky-truy-cap.svg` (khung trang có 4 tab) |
| 7 | Tab **Tài khoản nội bộ** + hộp thoại "Tạo tài khoản mới" | `frontend/src/features/admin/AdminUsersTab.tsx` | Bảng Email / Họ tên / Vai trò (ô chọn đổi vai trò ngay trên dòng) / Hoạt động (công tắc khóa – mở khóa); nút **Thêm tài khoản** mở hộp thoại 4 ô: Email, Họ và tên, Vai trò, Mật khẩu | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/03-quan-tri-nguoi-dung.svg` |
| 8 | Tab **Phân quyền theo vai trò** + hộp thoại "Thêm quy tắc phân quyền" | `frontend/src/features/admin/AdminPoliciesTab.tsx` | Bảng Vai trò (nhãn màu) / Đường dẫn API / Phương thức / nút xóa (kèm xác nhận "Xóa quy tắc này?"); hộp thoại thêm rule 3 ô Vai trò, Đường dẫn API, Phương thức | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/04-quan-tri-chinh-sach.svg` |
| 9 | Tab **Nhật ký hoạt động** | `frontend/src/features/admin/AdminPage.tsx` (khai báo trực tiếp trong `Tabs.items`) | Bảng 5 cột Thời điểm / Hành động (Tag màu theo `AUDIT_ACTION_LABELS`) / Đối tượng (`formatAuditTarget`) / Địa chỉ IP / Chi tiết (`formatAuditDetails`); chỉ đọc, không có nút sửa – xóa | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/06-nhat-ky-truy-cap.svg` |
| 10 | Tab **Cài đặt hệ thống** | `frontend/src/features/admin/AdminSettingsTab.tsx` | Form 3 nhóm Thông tin tòa nhà & Báo cáo · Email nhắc nợ & Vận hành · Gợi ý nhập liệu & Mẫu Excel (16 khóa, có công tắc `include_template_samples`), nút **Lưu cấu hình hệ thống** | Chưa chụp – xem prototype `docs/05-prototype/01-nen-tang-dang-nhap/05-quan-tri-cau-hinh.svg` |
| 11 | Trang **403 – Không có quyền truy cập** | `frontend/src/App.tsx` (`RequireRole`) | Hiện khi vào `/quan-tri` mà không phải ADMIN; có nút "Về trang Tổng quan" | Chưa chụp – chưa có wireframe riêng |
| 12 | Chặn truy cập khi **chưa đăng nhập** | `frontend/src/App.tsx` (`RequireAuth`) | Chưa có phiên thì chuyển về `/login`; trong lúc kiểm tra phiên hiện vòng xoay chờ | — |

## 2. API mà từng màn hình gọi

| Màn hình | API |
|---|---|
| 1, 2 – Đăng nhập | `GET /api/v1/system/config` (lấy tên tòa nhà, phụ đề, placeholder), `POST /api/v1/auth/jwt/login` |
| 4 – AppLayout | `GET /api/v1/auth/me` (kiểm tra phiên khi tải lại), `GET /api/v1/system/config`, `POST /api/v1/auth/logout` |
| 5 – Đổi mật khẩu | `POST /api/v1/auth/change-password` |
| 6 – AdminPage | `GET /api/v1/admin/settings` (đọc `grafana_url` cho nút bảng điều khiển) + dữ liệu của 4 tab |
| 7 – Tài khoản nội bộ | `GET /api/v1/admin/users`, `POST /api/v1/admin/users`, `PATCH /api/v1/admin/users/{user_id}` |
| 8 – Phân quyền | `GET /api/v1/admin/casbin-policies`, `POST /api/v1/admin/casbin-policies`, `DELETE /api/v1/admin/casbin-policies` (tham số trong body) |
| 9 – Nhật ký | `GET /api/v1/admin/audit-logs` |
| 10 – Cài đặt | `GET /api/v1/admin/settings`, `PATCH /api/v1/admin/settings` |

## 3. Thành phần dùng chung (không phải màn hình riêng)

- `frontend/src/app/authContext.tsx` – `AuthProvider` / `useAuth`: giữ `user`, `token`, `loading`; lưu phiên trong `sessionStorage`; **tự đăng xuất sau 30 phút không thao tác** và cảnh báo ở phút thứ 28 (khớp `SESSION_IDLE_TIMEOUT_MINUTES = 30` của backend).
- `frontend/src/app/apiClient.ts` – axios `baseURL: "/api/v1"`, timeout 15 s, interceptor gắn `Authorization: Bearer`; gặp **401** thì xóa token và đưa về `/login`.
- `frontend/src/shared/api/systemConfig.ts` – hook `useSystemConfig()` đọc `/system/config`, có giá trị mặc định `DEFAULT_SYSTEM_CONFIG` nên giao diện vẫn hiển thị được khi API chưa trả về.
- `frontend/src/features/admin/useAdminData.ts` – 4 `useQuery` + 5 `useMutation` cho phần quản trị; mỗi mutation thành công đều làm mới danh sách liên quan và cả nhật ký.
- `frontend/src/shared/utils/format.ts` – `ROLE_LABELS` (Quản trị viên / Tổ trưởng dân phố / Kế toán BQT kèm màu Tag), `AUDIT_ACTION_LABELS`, `formatAuditTarget`, `formatAuditDetails`, `formatDateVN`, `formatVND`.

## 4. Nguyên tắc giao diện phần này

1. **Menu và route ẩn theo vai trò** để dễ dùng, nhưng quyền thật do **backend** kiểm bằng PyCasbin — gọi thẳng API vẫn nhận 403.
2. **Không có nút xóa** ở cả tài khoản và nhật ký: dữ liệu kiểm toán chỉ ghi thêm, tài khoản chỉ khóa.
3. Mọi thông báo lỗi hiển thị **nguyên văn `detail`** của backend (tiếng Việt, có mã lỗi đi kèm trong HTTP status) để người dùng biết phải sửa gì.
4. Toàn bộ nhãn, cột, nút trong các wireframe `docs/05-prototype/01-nen-tang-dang-nhap/` được lấy từ chính các file trên, không tự đặt tên khác.
