# Tổng hợp API – Phần Nền tảng, Đăng nhập & Phân quyền

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Nguồn: `backend/app/modules/identity/adapters/inbound/router.py` (13 endpoint) và `backend/app/modules/audit/adapters/inbound/router.py` (1 endpoint), đối chiếu `dependencies.py` và `backend/app/seed.py`.
> Tiền tố chung `/api/v1` · Xác thực `Authorization: Bearer <JWT>` · Quyền kiểm bằng PyCasbin (bảng `CASBIN_RULE`) · Swagger ở `/api/docs` (chỉ bật khi `APP_ENV=development`).

## 1. Bảng API

### 1.1 Router `identity` – tag "Xác thực & Quản trị" (prefix `/api/v1`)

| # | Phương thức | Đường dẫn | Chức năng | Vai trò được dùng |
|---|---|---|---|---|
| 1 | POST | `/api/v1/auth/jwt/login` | Đăng nhập hệ thống (UC01): xác thực email/mật khẩu Argon2, tạo phiên trong `PHIEN_DANG_NHAP`, cấp JWT; ghi nhật ký `LOGIN`. Trả `access_token`, `token_type`, `user` | **Công khai** (không cần token) |
| 2 | POST | `/api/v1/auth/logout` | Đăng xuất & thu hồi phiên (UC02): đặt `revoked_at` cho `jti` hiện tại; ghi nhật ký `LOGOUT`. Trả `204` | Mọi vai trò đã đăng nhập |
| 3 | POST | `/api/v1/auth/change-password` | Đổi mật khẩu (UC02): kiểm tra mật khẩu cũ, kiểm tra độ mạnh mật khẩu mới, băm lại và **thu hồi toàn bộ phiên**; ghi nhật ký `UPDATE`. Trả `204` | Mọi vai trò đã đăng nhập |
| 4 | GET | `/api/v1/auth/me` | Lấy thông tin tài khoản hiện tại (id, email, họ tên, vai trò, `is_active`) để giao diện hiển thị menu theo vai trò | Mọi vai trò đã đăng nhập |
| 5 | GET | `/api/v1/admin/users` | Danh sách tài khoản cán bộ (UC03) – dùng cho tab "Tài khoản nội bộ" | **ADMIN** |
| 6 | POST | `/api/v1/admin/users` | Tạo tài khoản cán bộ mới (UC03): kiểm tra vai trò, độ mạnh mật khẩu, email chưa tồn tại, gán vai trò vào `CASBIN_RULE`; ghi nhật ký `CREATE`. Trả `201` | **ADMIN** |
| 7 | PATCH | `/api/v1/admin/users/{user_id}` | Cập nhật họ tên / đổi vai trò / khóa-mở khóa tài khoản (UC03); đổi vai trò hoặc khóa thì thu hồi mọi phiên của người đó; mở khóa thì đặt `failed_attempts = 0`; ghi nhật ký `UPDATE` | **ADMIN** |
| 8 | GET | `/api/v1/admin/casbin-policies` | Liệt kê toàn bộ rule phân quyền `(sub, obj, act)` trong `CASBIN_RULE` (UC03) | **ADMIN** |
| 9 | POST | `/api/v1/admin/casbin-policies` | Thêm rule phân quyền (UC03); trả `{"added": true/false}` (false khi rule đã tồn tại); ghi nhật ký `CREATE` cho `CASBIN_RULE`. Trả `201` | **ADMIN** |
| 10 | DELETE | `/api/v1/admin/casbin-policies` | Xóa rule phân quyền (UC03); tham số nằm trong **body** `{sub, obj, act}`; trả `{"removed": true/false}`; ghi nhật ký `UPDATE` | **ADMIN** |
| 11 | GET | `/api/v1/system/config` | Cấu hình hiển thị công khai: tên tòa nhà, phụ đề, tên Ban quản trị và các gợi ý nhập liệu/placeholder cho UI (dùng ngay ở trang đăng nhập) | **Công khai** (không cần token) |
| 12 | GET | `/api/v1/admin/settings` | Danh sách 16 khóa cấu hình chỉnh được kèm mô tả (tab "Cài đặt hệ thống") | **ADMIN** |
| 13 | PATCH | `/api/v1/admin/settings` | Cập nhật cấu hình vào `CAU_HINH_HE_THONG` (kiểm tra từng khóa: số nguyên dương, email người gửi, đường dẫn giám sát, `true/false`…); ghi nhật ký `UPDATE` cho `CAU_HINH_HE_THONG`; trả danh sách sau khi lưu | **ADMIN** |

### 1.2 Router `audit` – tag "Audit & Giám sát" (prefix `/api/v1/admin`)

| # | Phương thức | Đường dẫn | Chức năng | Vai trò được dùng |
|---|---|---|---|---|
| 14 | GET | `/api/v1/admin/audit-logs` | Tra cứu nhật ký truy cập (UC18) trong `NHAT_KY_TRUY_CAP`, đã che PII; lọc `hanh_dong` (khớp chính xác), `doi_tuong` (chứa chuỗi), phân trang `page` (≥1), `page_size` (1–100, mặc định 20). Trả `{items, total, page, page_size}` | **ADMIN** |

### 1.3 Endpoint hạ tầng (khai báo trong `backend/app/main.py`, không thuộc 2 router)

| Phương thức | Đường dẫn | Chức năng | Vai trò |
|---|---|---|---|
| GET | `/api/v1/health` | Trả `{status, service, env}` cho Docker healthcheck | Công khai |
| GET | `/metrics` | Số liệu Prometheus (không hiện trong schema) | Công khai (chỉ mở trong mạng nội bộ) |

**Tổng: 14 endpoint nghiệp vụ** (13 của `identity` + 1 của `audit`).

## 2. Dữ liệu gửi / nhận (Pydantic model trong router)

| Model | Trường | Dùng ở endpoint |
|---|---|---|
| `LoginRequest` | `email`, `password` | 1 |
| `LoginResponse` | `access_token`, `token_type` (`"bearer"`), `user: UserSummaryDTO` | 1 |
| `UserSummaryDTO` | `id`, `email`, `ho_ten`, `vai_tro`, `is_active` | 1, 4, 5, 6, 7 |
| `ChangePasswordRequest` | `old_password`, `new_password` (min 8) | 3 |
| `CreateUserRequest` | `email`, `password` (min 8), `ho_ten` (2–100), `vai_tro` | 6 |
| `UpdateUserRequest` | `ho_ten` (2–100, tuỳ chọn), `vai_tro` (tuỳ chọn), `is_active` (tuỳ chọn) | 7 |
| `CasbinPolicyDTO` | `sub`, `obj`, `act` | 9, 10 |
| `PublicSystemConfigDTO` | `building_name`, `app_subtitle`, `management_board_name`, `login_email_placeholder`, `sample_apartment_code`, `sample_period_hint`, `sample_fee_hint`, `sample_vehicle_hint` | 11 |
| `SystemSettingItemDTO` | `key`, `value`, `description` | 12, 13 |
| `UpdateSystemSettingsRequest` | `settings: dict[str, str]` | 13 |
| `AuditLogItemDTO` | `id`, `tai_khoan_id`, `hanh_dong`, `doi_tuong`, `du_lieu_thay_doi`, `dia_chi_ip`, `thoi_diem` | 14 |
| `AuditLogListResponse` | `items`, `total`, `page`, `page_size` | 14 |

## 3. Xác thực và phân quyền

- **Đăng nhập** trả JWT HS256 chứa `user_id` + `jti`. `jti` được đối chiếu với `PHIEN_DANG_NHAP` ở **mỗi request**, nên đăng xuất / đổi mật khẩu / khóa tài khoản có hiệu lực ngay, không phải chờ token hết hạn.
- **Kiểm tra phiên** (`is_session_valid`): chưa `revoked_at`, chưa quá `expires_at` (mặc định 12 giờ), lần hoạt động cuối không quá `SESSION_IDLE_TIMEOUT_MINUTES` (mặc định 30 phút).
- **Hai mức bảo vệ** trong `dependencies.py`:
  - `get_current_user` — chỉ cần token hợp lệ (dùng cho endpoint 2, 3, 4).
  - `require_permission` — sau khi xác thực, gọi `policy_engine.enforce(user_id, obj=request.url.path, act=request.method)`; không đạt thì `403`.
- **Casbin** so khớp bằng `keyMatch2` (`backend/app/config/casbin_model.conf`), nên rule `/api/v1/admin/users/*` phủ mọi `{user_id}`. Rule mặc định do `seed.py` nạp: ADMIN có đủ 9 rule cho các endpoint 5–14 (chia theo phương thức), không còn rule rộng `/api/v1/admin/*`.
- Hai endpoint công khai là 1 và 11 — cần thiết vì trang đăng nhập phải đọc `building_name` / `app_subtitle` / placeholder **trước khi** có token.

## 4. Mã lỗi chung

| Mã | Khi nào | Thông điệp thực tế trong code |
|---|---|---|
| 401 | Thiếu token / token sai / phiên đã hết hạn hoặc bị thu hồi / sai email-mật khẩu | "Thiếu token xác thực." · "Phiên đăng nhập không tồn tại hoặc đã hết hạn." · "Phiên làm việc đã hết hạn do không thao tác hoặc bị thu hồi." · "Email hoặc mật khẩu không đúng." |
| 403 | Sai vai trò, tài khoản bị khóa, đang bị khóa tạm | "Bạn không có quyền truy cập chức năng này theo chính sách PyCasbin." · "Tài khoản đã bị khóa. Vui lòng liên hệ Quản trị viên." · "Tài khoản tạm khóa 15 phút do đăng nhập sai quá 5 lần." |
| 404 | Không tìm thấy tài khoản cần cập nhật | "Không tìm thấy tài khoản cần cập nhật." |
| 409 | Email đã tồn tại khi tạo tài khoản | "Email '<email>' đã tồn tại trong hệ thống." |
| 422 | Dữ liệu không hợp lệ (vai trò lạ, mật khẩu yếu, mật khẩu cũ sai, cấu hình sai định dạng) | "Vai trò không hợp lệ (chỉ chấp nhận ADMIN, TO_TRUONG, KE_TOAN)." · "Mật khẩu phải bao gồm chữ hoa, chữ thường và chữ số." · "Mật khẩu hiện tại không đúng." · "Cấu hình 'smtp_port' phải là số nguyên dương." |

Riêng lỗi 422 của FastAPI: khi `APP_ENV=production`, `main.py` chỉ trả `{"detail": "Dữ liệu đầu vào không hợp lệ."}`; ở development trả danh sách phần tử chỉ gồm `loc` và `msg` (không phản chiếu lại dữ liệu người dùng gửi).

## 5. Ví dụ

**Đăng nhập**
```http
POST /api/v1/auth/jwt/login
Content-Type: application/json

{"email": "admin@bluemoon-fms.local", "password": "BlueMoon@Admin2026!"}
```
→ `200`:
```json
{"access_token": "<jwt>", "token_type": "bearer",
 "user": {"id": "…", "email": "admin@bluemoon-fms.local", "ho_ten": "Quản trị viên Hệ thống",
          "vai_tro": "ADMIN", "is_active": true}}
```

**Tạo tài khoản Tổ trưởng**
```http
POST /api/v1/admin/users
Authorization: Bearer <token ADMIN>
Content-Type: application/json

{"email": "totruong.a1@bluemoon-fms.local", "password": "ToTruong@2026",
 "ho_ten": "Nguyễn Thị Tổ Trưởng", "vai_tro": "TO_TRUONG"}
```
→ `201` `{"id": "…", "vai_tro": "TO_TRUONG", "is_active": true}`.

**Tra nhật ký đăng nhập**
```http
GET /api/v1/admin/audit-logs?hanh_dong=LOGIN&page=1&page_size=20
Authorization: Bearer <token ADMIN>
```
→ `{"items": [{"id": 12, "tai_khoan_id": "…", "hanh_dong": "LOGIN", "doi_tuong": "TAI_KHOAN:…",
   "du_lieu_thay_doi": {"email": "…"}, "dia_chi_ip": "203.0.113.9", "thoi_diem": "…"}],
   "total": 1, "page": 1, "page_size": 20}`

**Gỡ một rule phân quyền** (chú ý: tham số nằm trong body, không phải query)
```http
DELETE /api/v1/admin/casbin-policies
Authorization: Bearer <token ADMIN>
Content-Type: application/json

{"sub": "TO_TRUONG", "obj": "/api/v1/ho-khau/*", "act": "GET"}
```
→ `200` `{"removed": true}`.

## 6. Ghi chú khi đọc code

1. `GET /system/config` **không** yêu cầu token là chủ ý: trang đăng nhập cần tên tòa nhà và phụ đề trước khi người dùng đăng nhập.
2. `DELETE /admin/casbin-policies` dùng body thay vì query string — hơi khác thói quen REST, giao diện `AdminPoliciesTab.tsx` gọi bằng `apiClient.delete(url, { data: vals })`.
3. Không có API xóa tài khoản, không có API quên/đặt lại mật khẩu; xem mục 4 trong `docs/10-trien-khai/db-tai-khoan.md`.
4. Mọi thao tác quản trị (5–14) đều ghi `NHAT_KY_TRUY_CAP`, nên có thể đối chiếu lại ở tab "Nhật ký hoạt động".
