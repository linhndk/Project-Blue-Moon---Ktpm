# Prototype / Wireframe – Phần Nền tảng, Đăng nhập & Phân quyền

> Người thực hiện: **Nguyễn Văn Lưu (Người 1)** · Vẽ dạng khung (wireframe) bám theo giao diện thật trong `frontend/src/features/auth/`, `frontend/src/features/admin/` và `frontend/src/shared/components/AppLayout.tsx` (nhãn, cột, nút lấy từ code). Dữ liệu trong hình là dữ liệu giả.
> Số tròn đỏ là ghi chú hành vi.

| # | Màn hình | File | Vai trò | API dùng |
|---|---|---|---|---|
| 01 | Đăng nhập | [01-dang-nhap.svg](01-dang-nhap.svg) | Mọi người dùng (chưa đăng nhập) | `GET /api/v1/system/config`, `POST /api/v1/auth/jwt/login` |
| 02 | Đăng nhập lỗi (sai mật khẩu / bị khóa) | [02-dang-nhap-loi.svg](02-dang-nhap-loi.svg) | Mọi người dùng | `POST /api/v1/auth/jwt/login` |
| 03 | Quản trị – tab "Tài khoản nội bộ" | [03-quan-tri-nguoi-dung.svg](03-quan-tri-nguoi-dung.svg) | ADMIN | `GET/POST /api/v1/admin/users`, `PATCH /api/v1/admin/users/{user_id}` |
| 04 | Quản trị – tab "Phân quyền theo vai trò" (Casbin) | [04-quan-tri-chinh-sach.svg](04-quan-tri-chinh-sach.svg) | ADMIN | `GET/POST/DELETE /api/v1/admin/casbin-policies` |
| 05 | Quản trị – tab "Cài đặt hệ thống" | [05-quan-tri-cau-hinh.svg](05-quan-tri-cau-hinh.svg) | ADMIN | `GET/PATCH /api/v1/admin/settings` |
| 06 | Quản trị – tab "Nhật ký hoạt động" | [06-nhat-ky-truy-cap.svg](06-nhat-ky-truy-cap.svg) | ADMIN | `GET /api/v1/admin/audit-logs` |
| 07 | Đổi mật khẩu (hộp thoại) và khóa tài khoản | [07-doi-mat-khau-khoa-tai-khoan.svg](07-doi-mat-khau-khoa-tai-khoan.svg) | Mọi người dùng / ADMIN | `POST /api/v1/auth/change-password`, `PATCH /api/v1/admin/users/{user_id}` |

## Xem nhanh

![01](01-dang-nhap.svg)
![02](02-dang-nhap-loi.svg)
![03](03-quan-tri-nguoi-dung.svg)
![04](04-quan-tri-chinh-sach.svg)
![05](05-quan-tri-cau-hinh.svg)
![06](06-nhat-ky-truy-cap.svg)
![07](07-doi-mat-khau-khoa-tai-khoan.svg)

## Nút nào làm gì

### 01 – Đăng nhập (`LoginPage.tsx`)
- Tiêu đề và phụ đề thẻ đăng nhập lấy từ `building_name`, `app_subtitle`; ô Email dùng gợi ý `login_email_placeholder` – cả ba đọc từ `GET /api/v1/system/config`, không cần token.
- **Đăng nhập**: gửi email + mật khẩu tới `POST /api/v1/auth/jwt/login`; thành công thì lưu `access_token` và user vào `sessionStorage` (`bm_access_token`, `bm_user`) rồi chuyển về `/`.
- Bỏ trống Email hoặc Mật khẩu: form chặn tại chỗ với câu "Vui lòng nhập email." / "Vui lòng nhập mật khẩu." (không gọi API).

### 02 – Đăng nhập lỗi
- Khung đỏ phía trên form hiển thị đúng `detail` do backend trả về, ba trường hợp: 401 "Email hoặc mật khẩu không đúng.", 403 "Tài khoản tạm khóa 15 phút do đăng nhập sai quá 5 lần.", 403 "Tài khoản đã bị khóa. Vui lòng liên hệ Quản trị viên."
- Mất kết nối máy chủ (không có `response.data.detail`): hiện "Không thể kết nối tới máy chủ. Vui lòng thử lại.".
- Nút **Đăng nhập** chuyển sang trạng thái loading trong lúc chờ, không cho bấm hai lần.

### 03 – Tab "Tài khoản nội bộ" (`AdminUsersTab.tsx`)
- **Thêm tài khoản**: mở hộp thoại "Tạo tài khoản mới" gồm Email, Họ và tên, Vai trò (Quản trị viên / Tổ trưởng dân phố / Kế toán BQT), Mật khẩu (tối thiểu 8 ký tự) → `POST /api/v1/admin/users`.
- Ô chọn ở cột **Vai trò**: đổi là gọi `PATCH /api/v1/admin/users/{user_id}` với `{vai_tro}` → cập nhật `TAI_KHOAN.vai_tro`, đồng bộ lại quyền trong `CASBIN_RULE` và thu hồi các phiên đang mở của người đó.
- Công tắc ở cột **Hoạt động**: tắt = khóa tài khoản (`is_active = false`, thu hồi phiên); bật lại = mở khóa và đặt `failed_attempts = 0`, xóa `locked_until`.
- Bảng không có nút xóa: hệ thống không xóa tài khoản, chỉ khóa.
- Nút **Bảng điều khiển hệ thống** (góc phải) mở Grafana theo `grafana_url` trong cấu hình.

### 04 – Tab "Phân quyền theo vai trò" (`AdminPoliciesTab.tsx`)
- **Thêm quy tắc phân quyền**: hộp thoại 3 ô Vai trò / Đường dẫn API / Phương thức (GET, POST, PATCH, DELETE) → `POST /api/v1/admin/casbin-policies`; nếu rule đã tồn tại, backend trả `{"added": false}` và không tạo thêm dòng.
- Nút **X** ở cột Xóa: hỏi "Xóa quy tắc này?" rồi gửi `DELETE /api/v1/admin/casbin-policies` kèm body `{sub, obj, act}`.
- Mỗi dòng là một rule trong bảng `CASBIN_RULE`; quyền có hiệu lực ngay ở request kế tiếp vì engine tự nạp lại khi bảng thay đổi.

### 05 – Tab "Cài đặt hệ thống" (`AdminSettingsTab.tsx`)
- Ba nhóm: "Thông tin tòa nhà & Báo cáo", "Email nhắc nợ & Vận hành", "Gợi ý nhập liệu & Mẫu Excel".
- **Lưu cấu hình hệ thống**: `PATCH /api/v1/admin/settings` với 16 khóa chỉnh được; dữ liệu vào bảng `CAU_HINH_HE_THONG` và ghi nhật ký `CAU_HINH_HE_THONG`.
- Công tắc "Kèm dòng dữ liệu ví dụ khi tải tệp Excel mẫu" gửi `include_template_samples` dạng `true`/`false`.
- Sai định dạng thì báo lỗi tại chỗ, ví dụ "Cấu hình 'smtp_port' phải là số nguyên dương." hoặc "Đường dẫn giám sát chỉ chấp nhận path nội bộ (/...) hoặc URL http(s)://.".

### 06 – Tab "Nhật ký hoạt động" (`AdminPage.tsx`)
- Bảng 5 cột Thời điểm / Hành động / Đối tượng / Địa chỉ IP / Chi tiết, dữ liệu từ `GET /api/v1/admin/audit-logs` (mặc định trang 1, 20 dòng mỗi trang).
- Nhãn Hành động đổi màu theo `AUDIT_ACTION_LABELS`: Đăng nhập (xanh dương), Tạo mới (xanh lá), Cập nhật (cam), Hủy bỏ (đỏ), Đăng xuất (xám).
- Đối tượng hiển thị dạng "Tài khoản (3f2a9c1b…)" nhờ `formatAuditTarget`; Chi tiết rút gọn 4 khóa đầu và CCCD/mật khẩu đã bị che.
- Không có nút sửa/xóa: bảng chỉ ghi thêm. Muốn xem log chi tiết theo thời gian thực thì dùng Grafana.

### 07 – Đổi mật khẩu / khóa tài khoản
- Nút **Đổi mật khẩu** trên thanh tiêu đề (mọi vai trò) mở hộp thoại: Mật khẩu hiện tại + Mật khẩu mới (>= 8 ký tự, gồm chữ hoa, thường, số) → `POST /api/v1/auth/change-password`.
- **Xác nhận đổi**: thành công hiện "Đổi mật khẩu thành công. Vui lòng đăng nhập lại.", thu hồi toàn bộ phiên và quay về `/login`. Sai mật khẩu cũ: HTTP 422 "Mật khẩu hiện tại không đúng.".
- **Hủy**: đóng hộp thoại, xóa dữ liệu đã gõ.
- Phần khóa tài khoản nằm ở công tắc cột Hoạt động của màn hình 03 (không có màn hình riêng).

## Luồng điều hướng

```mermaid
flowchart LR
    L["01 Đăng nhập"] -- "sai mật khẩu / bị khóa" --> E["02 Đăng nhập lỗi"]
    L -- "thành công" --> H["Khung ứng dụng: header có Đổi mật khẩu / Đăng xuất"]
    H -- "bấm Đổi mật khẩu" --> P["07 Đổi mật khẩu"]
    H -- "vai trò ADMIN" --> A["/quan-tri: Quản trị Hệ thống"]
    A -- "tab" --> U["03 Tài khoản nội bộ"]
    A -- "tab" --> C["04 Phân quyền theo vai trò"]
    A -- "tab" --> G["06 Nhật ký hoạt động"]
    A -- "tab" --> S["05 Cài đặt hệ thống"]
    U -- "công tắc Hoạt động" --> P
```

## Ghi chú kỹ thuật
- Khung màn hình 03–07 mô phỏng `AppLayout.tsx`: sidebar chọn "Quản trị Hệ thống", header hiện `ho_ten` + Tag vai trò, hai nút "Đổi mật khẩu" và "Đăng xuất".
- Bốn tab của `/quan-tri` đúng thứ tự trong `AdminPage.tsx`: Tài khoản nội bộ · Phân quyền theo vai trò · Nhật ký hoạt động · Cài đặt hệ thống.
- Màn hình 01–02 là trang công khai duy nhất; mọi route khác đi qua `RequireAuth` (chưa có phiên thì về `/login`) và `RequireRole` (`/quan-tri` chỉ dành cho ADMIN, sai vai trò hiện trang 403 "Không có quyền truy cập").
