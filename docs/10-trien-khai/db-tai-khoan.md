# Cơ sở dữ liệu & tài khoản – cách tạo bảng và tạo tài khoản

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Nguồn: `backend/alembic/`, `backend/app/seed.py`, `backend/app/config/settings.py`, `.env.example`, `backend/app/modules/identity/adapters/inbound/router.py`, `frontend/src/features/admin/AdminUsersTab.tsx`.
> Nội dung: (1) CSDL tự tạo bảng thế nào, (2) tài khoản ADMIN lấy ở đâu, (3) cách tạo thêm tài khoản TO_TRUONG / KE_TOAN.

## 1. CSDL tự tạo bảng – Alembic migration

### 1.1 Hai bước phiên bản

| Revision | File | Tạo ra |
|---|---|---|
| `0001_initial_19_tables` | `backend/alembic/versions/0001_initial_19_tables.py` | **19 bảng nghiệp vụ** + các CHECK constraint, index (kể cả index duy nhất có điều kiện) |
| `0002_system_settings_table` | `backend/alembic/versions/0002_system_settings_table.py` | Bảng `CAU_HINH_HE_THONG` (cấu hình chỉnh được từ giao diện) |

Thứ tự tạo bảng trong `0001` tuân theo phụ thuộc khóa ngoại: `TAI_KHOAN` → `CAN_HO` → `HO_KHAU` → `LICH_SU_HO_KHAU` → `NHAN_KHAU` → `TAM_TRU_TAM_VANG` → `PHUONG_TIEN` → `CHI_SO_DICH_VU` → `KHOAN_THU` → `BANG_GIA_BAC_THANG` → `DOT_THU` → `DOT_THU_KHOAN_THU` → `CONG_NO_HO_KHAU` → `PHIEU_THU` → `CHI_TIET_PHIEU_THU` → `LICH_SU_NHAC_NO` → `NHAT_KY_TRUY_CAP` → `PHIEN_DANG_NHAP` → `CASBIN_RULE`. Khoá ngoại `HO_KHAU.chu_ho_id` được thêm **sau** khi có `NHAN_KHAU` và khai báo `deferrable=True, initially="DEFERRED"`.

`downgrade()` xóa theo thứ tự ngược lại, nên `alembic downgrade base` trả CSDL về rỗng.

### 1.2 Lệnh tạo bảng

Trong Docker (mặc định): container `api` tự chạy khi khởi động, không cần làm gì —

```text
CMD ["sh", "-c", "alembic upgrade head && python -m app.seed && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2"]
```

Chạy tay ngoài Docker:

```bash
cd backend
uv run alembic upgrade head          # áp dụng 0001 rồi 0002
uv run alembic current               # xem đang ở revision nào (kỳ vọng: 0002_system_settings_table)
uv run alembic downgrade base        # (tuỳ chọn) xoá sạch để làm lại từ đầu
```

`alembic/env.py` lấy chuỗi kết nối từ `Settings` + secret `db_password`:

```python
settings = Settings()
secrets = DockerSecretProvider(settings.secrets_dir)
return settings.build_database_url(secrets.get_secret("db_password"))
```

nên **không cần sửa `alembic.ini`**; chỉ cần đúng biến `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER` trong `.env` và file secret `db_password`.

### 1.3 Kết quả mong đợi

Sau `upgrade head`: **19 bảng nghiệp vụ + `CAU_HINH_HE_THONG` + `alembic_version`** (bảng do Alembic tự tạo). Kiểm tra:

```bash
docker compose exec db psql -U bluemoon_app -d bluemoon_fms -c '\dt'
```

Lưu ý: tên bảng viết HOA, khi truy vấn bằng `psql` phải đặt trong nháy kép, ví dụ `SELECT email, vai_tro FROM "TAI_KHOAN";`.

## 2. Tài khoản ADMIN lấy ở đâu

### 2.1 Khai báo trong `.env`

`.env.example` có sẵn 2 biến:

```dotenv
# Tài khoản quản trị khởi tạo lần đầu (khuyến nghị đổi ngay hoặc truyền qua secret trong production)
INITIAL_ADMIN_EMAIL=admin@bluemoon-fms.local
INITIAL_ADMIN_PASSWORD=
```

`backend/app/config/settings.py` đọc chúng thành `initial_admin_email` (mặc định `admin@bluemoon-fms.local`) và `initial_admin_password` (mặc định `None`).

### 2.2 `backend/app/seed.py` tạo tài khoản

Chạy bằng `uv run python -m app.seed` (hoặc tự động trong CMD của container `api`). Hàm `run_seed()` → `seed_session()`:

1. Tìm `TAI_KHOAN` theo `initial_admin_email`. **Nếu chưa có** thì tạo mới với `vai_tro = "ADMIN"`, `is_active = True`, mật khẩu băm Argon2 (`argon2.PasswordHasher`), `ho_ten = "Quản trị viên Hệ thống"`, và thêm một dòng `CASBIN_RULE(ptype="g", v0=<uuid tài khoản>, v1="ADMIN")` để gán người dùng vào vai trò.
2. Xóa các rule cũ trong `DEPRECATED_CASBIN_POLICIES` (ví dụ `ADMIN /api/v1/admin/* GET` đã bị thay bằng danh sách endpoint cụ thể — least privilege).
3. Thêm các rule của `DEFAULT_CASBIN_POLICIES` nếu chưa có (bảng `CASBIN_RULE`, `ptype="p"`).
4. `seed_default_system_settings()`: chèn 16 khóa mặc định vào `CAU_HINH_HE_THONG`, **không ghi đè** giá trị người dùng đã sửa.

Seed **idempotent**: chạy lại nhiều lần không tạo tài khoản trùng và không mất chỉnh sửa cấu hình.

Mật khẩu admin được quyết định theo thứ tự trong `_resolve_initial_admin_password`:

| Thứ tự | Nguồn | Ghi chú |
|---|---|---|
| 1 | `INITIAL_ADMIN_PASSWORD` trong `.env` | Nếu đặt thì dùng luôn |
| 2 | Docker Secret `/run/secrets/initial_admin_password` | Cách khuyến nghị cho production |
| 3 | `RuntimeError` nếu `APP_ENV=production` | Bắt buộc phải có mật khẩu, không dùng mặc định |
| 4 | Mật khẩu mặc định `BlueMoon@Admin2026!` | **Chỉ ở môi trường dev** (`APP_ENV=development`) |

Vì `.env.example` để `INITIAL_ADMIN_PASSWORD=` (rỗng) và `APP_ENV=development`, lần chạy đầu trên máy dev sẽ có tài khoản:

```text
Email:    admin@bluemoon-fms.local
Mật khẩu: BlueMoon@Admin2026!
```

### 2.3 Việc cần làm ngay sau lần đăng nhập đầu

1. Đăng nhập bằng tài khoản trên.
2. Bấm **Đổi mật khẩu** trên thanh tiêu đề (`AppLayout.tsx`) → `POST /api/v1/auth/change-password` với `old_password` / `new_password`. Mật khẩu mới phải ≥ 8 ký tự, có **chữ hoa, chữ thường và chữ số** (`validate_password_strength`); đổi xong hệ thống **thu hồi toàn bộ phiên** và quay về `/login`.
3. Ở production: đặt `APP_ENV=production` để tắt `/api/docs`, `/api/redoc`, `/api/openapi.json` và rút gọn phản hồi lỗi 422.

## 3. Tạo thêm tài khoản TO_TRUONG / KE_TOAN

### 3.1 Cách 1 – qua giao diện Quản trị (dễ nhất)

Đăng nhập bằng ADMIN → menu **Quản trị Hệ thống** (`/quan-tri`) → tab **Tài khoản nội bộ** (`frontend/src/features/admin/AdminUsersTab.tsx`):

- Nút **Thêm tài khoản** → hộp thoại "Tạo tài khoản mới" gồm 4 ô: **Email**, **Họ và tên**, **Vai trò** (Quản trị viên / Tổ trưởng dân phố / Kế toán BQT), **Mật khẩu (tối thiểu 8 ký tự)** → gọi `POST /api/v1/admin/users`.
- Bảng hiển thị Email / Họ tên / Vai trò / Hoạt động; ô chọn ở cột Vai trò gọi `PATCH /api/v1/admin/users/{user_id}` khi đổi vai trò; công tắc ở cột Hoạt động gọi cùng endpoint khi khóa / mở khóa.

### 3.2 Cách 2 – gọi API trực tiếp

```http
POST /api/v1/admin/users
Authorization: Bearer <token của ADMIN>
Content-Type: application/json

{"email": "totruong.a1@bluemoon-fms.local",
 "password": "ToTruong@2026",
 "ho_ten": "Nguyễn Thị Tổ Trưởng",
 "vai_tro": "TO_TRUONG"}
```

→ `201 Created` với `{"id", "email", "ho_ten", "vai_tro", "is_active": true}`.
Đổi vai trò hoặc khóa tài khoản:

```http
PATCH /api/v1/admin/users/{user_id}
{"vai_tro": "KE_TOAN"}      # hoặc {"is_active": false}
```

Backend (`IdentityUseCases.create_user` / `update_user`) kiểm tra:

| Kiểm tra | Lỗi trả về |
|---|---|
| `vai_tro` phải thuộc `VALID_ROLES` = {`ADMIN`, `TO_TRUONG`, `KE_TOAN`} | 422 "Vai trò không hợp lệ (chỉ chấp nhận ADMIN, TO_TRUONG, KE_TOAN)." |
| Mật khẩu ≥ 8 ký tự, có chữ hoa + chữ thường + chữ số | 422 "Mật khẩu phải bao gồm chữ hoa, chữ thường và chữ số." |
| Email chưa tồn tại (so sau khi `strip().lower()`) | 409 "Email '...' đã tồn tại trong hệ thống." |
| Người gọi phải là ADMIN | 401 nếu thiếu token, 403 "Bạn không có quyền truy cập chức năng này theo chính sách PyCasbin." |

Sau khi lưu tài khoản, `create_user` gọi `self._policy.sync_user_role(...)` để ghi quan hệ người dùng → vai trò vào `CASBIN_RULE` (`ptype="g"`, `v0` = UUID người dùng, `v1` = vai trò). Đổi vai trò hoặc khóa tài khoản sẽ **thu hồi mọi phiên đang mở** của người đó (`revoke_all_for_user`), buộc đăng nhập lại.

### 3.3 Quyền của vai trò mới lấy từ đâu

Tài khoản `TO_TRUONG` / `KE_TOAN` **không cần cấu hình gì thêm**: quyền đến từ các dòng `ptype="p"` trong `CASBIN_RULE` do `seed.py` nạp sẵn (`DEFAULT_CASBIN_POLICIES`).

| Vai trò | Nhóm quyền mặc định (seed) |
|---|---|
| `ADMIN` | `/api/v1/admin/users` (GET, POST), `/api/v1/admin/users/*` (PATCH), `/api/v1/admin/casbin-policies` (GET, POST, DELETE), `/api/v1/admin/settings` (GET, PATCH), `/api/v1/admin/audit-logs` (GET) |
| `TO_TRUONG` | `/api/v1/can-ho`, `/api/v1/ho-khau`, `/api/v1/nhan-khau`, `/api/v1/tam-tru-vang` (GET/POST/PATCH tương ứng), `/api/v1/thong-ke/dan-cu`, `/api/v1/bao-cao/dan-cu.xlsx` |
| `KE_TOAN` | Xem `/api/v1/can-ho`, `/api/v1/ho-khau` (+ `/api/v1/ho-khau/*`); nghiệp vụ `/api/v1/khoan-thu`, `/api/v1/dot-thu`, `/api/v1/chi-so`, `/api/v1/phuong-tien`, `/api/v1/phieu-thu`, `/api/v1/cong-no/*`, `/api/v1/thong-ke/thu-phi`, `/api/v1/bao-cao/thu-phi.xlsx`, `/api/v1/bao-cao/thu-phi.pdf` |

Casbin so khớp đường dẫn bằng `keyMatch2` (xem `backend/app/config/casbin_model.conf`: `m = g(r.sub, p.sub) && keyMatch2(r.obj, p.obj) && r.act == p.act`), nên rule `/api/v1/admin/users/*` phủ mọi `{user_id}`. Nếu nhóm thêm endpoint mới, phải thêm rule tương ứng — làm ở tab **Phân quyền theo vai trò** (`AdminPoliciesTab.tsx`) hoặc `POST /api/v1/admin/casbin-policies` với body `{sub, obj, act}`.

### 3.4 Kiểm tra nhanh sau khi tạo

```sql
-- Tài khoản đã tạo chưa, vai trò gì
SELECT email, ho_ten, vai_tro, is_active FROM "TAI_KHOAN" ORDER BY email;

-- Đã gán vai trò cho PyCasbin chưa (v0 = UUID người dùng, v1 = vai trò)
SELECT v0, v1 FROM "CASBIN_RULE" WHERE ptype = 'g';

-- Rule quyền đang có cho một vai trò
SELECT v0, v1, v2 FROM "CASBIN_RULE" WHERE ptype = 'p' AND v0 = 'TO_TRUONG';
```

Nhật ký tạo/sửa tài khoản nằm trong `NHAT_KY_TRUY_CAP` (`hanh_dong = CREATE` / `UPDATE`, `doi_tuong = TAI_KHOAN:<uuid>`) và xem được ở tab **Nhật ký hoạt động**.

## 4. Những điều cần biết (hạn chế của thiết kế)

1. **Không có chức năng "quên mật khẩu"** và không có API đặt lại mật khẩu cho người khác. ADMIN chỉ khóa/mở khóa tài khoản; muốn cấp lại mật khẩu phải cập nhật `hashed_password` bằng Argon2 (thao tác CSDL thủ công) — nên ghi vào phần rủi ro khi vận hành.
2. **Không xóa tài khoản**: UI và API chỉ có khóa (`is_active = false`) để giữ vết nhật ký kiểm toán (mọi `NHAT_KY_TRUY_CAP.tai_khoan_id` là FK `ON DELETE RESTRICT`).
3. **Không có UI đổi `ho_ten`** dù `PATCH /api/v1/admin/users/{user_id}` hỗ trợ: `useAdminData.updateUserMut` chỉ gửi `is_active` và `vai_tro`.
4. Form tạo tài khoản ở frontend chỉ kiểm tra `min: 8` ký tự; nếu mật khẩu thiếu chữ hoa/số thì **backend** trả 422 và giao diện hiện message lỗi (đã ghi trong `docs/08-kiem-thu/ui-testcases-01-nen-tang-dang-nhap.md`, ca UI-N1-24).
5. Tài khoản ADMIN **đầu tiên** chỉ sinh từ `seed.py`; ADMIN hiện có có thể tạo thêm ADMIN khác qua giao diện, nên chỉ cần bảo vệ mật khẩu của tài khoản khởi tạo là đủ.
