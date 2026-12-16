# Slide thuyết trình – Phần 1: Nền tảng, Đăng nhập & Phân quyền (3 slide)

> Người trình bày: **Nguyễn Văn Lưu (Người 1)** · Thời lượng gợi ý: 3 phút · Có thể dán nội dung này vào PowerPoint / Google Slides.

---

## Slide 1 – Phần nền tảng làm gì?

**Tiêu đề:** Một cửa vào, ba vai trò, một cuốn nhật ký

- 4 Use Case: **UC01** Đăng nhập · **UC02** Đổi mật khẩu, đăng xuất · **UC03** Quản lý tài khoản & phân quyền PyCasbin · **UC18** Nhật ký truy cập & giám sát
- Người dùng: **ADMIN** (quản trị) · **TO_TRUONG** (tổ trưởng dân phố) · **KE_TOAN** (kế toán BQT) – đúng 3 mã vai trò trong `casbin_model.conf` và ràng buộc `CHECK` của bảng `TAI_KHOAN`
- Quy mô phần này: **14 API** · **5 bảng CSDL** (`TAI_KHOAN`, `PHIEN_DANG_NHAP`, `CASBIN_RULE`, `NHAT_KY_TRUY_CAP`, `CAU_HINH_HE_THONG`) · **7 màn hình** · **15 user story**

*Hình:* wireframe `01-dang-nhap.svg` và `03-quan-tri-nguoi-dung.svg` (`docs/05-prototype/01-nen-tang-dang-nhap/`)

*Lời nói:* "Phần của em không nghiệp vụ thu phí, mà là cái cửa ai cũng phải đi qua: đăng nhập, biết mình có quyền gì, và mọi thao tác đều để lại dấu vết. Phần dân cư của Linh và phần thu phí của các bạn đều dựa vào ba thứ này."

---

## Slide 2 – Thiết kế: phiên là dữ liệu thật, quyền là dữ liệu thật

**Tiêu đề:** Đăng nhập → kiểm quyền → ghi nhật ký

```
POST /auth/jwt/login  →  Argon2 verify  →  PHIEN_DANG_NHAP (jti, expires_at +12h)
   → JWT HS256 (sub, jti, iat, exp)  →  phản hồi {access_token, user}

Mọi request sau:  require_permission
   → đọc PHIEN_DANG_NHAP theo jti: revoked_at? quá 30 phút không thao tác?   → 401
   → PyCasbin: g(user_id, vai_tro) && keyMatch2(path, rule) && act == method   → 403
   → use case  →  PostgresAuditAdapter ghi NHAT_KY_TRUY_CAP (đã che CCCD)
```

| Quyết định | Lý do | Kiểm tra ở |
|---|---|---|
| Phiên lưu bảng `PHIEN_DANG_NHAP`, không chỉ JWT | JWT tự nó không thu hồi được: đăng xuất và khóa tài khoản phải có hiệu lực ngay | `session_policy.is_session_valid`, `revoke_all_for_user` |
| Quyền lưu bảng `CASBIN_RULE` | Mở/đóng quyền bằng dữ liệu, không phải sửa code và deploy lại; 53 rule mặc định trong `seed.py` | `CasbinPolicyEngine`, `casbin_model.conf` |
| Kiểm quyền ở backend, ẩn menu chỉ là phụ | Giao diện có thể bị vượt qua; API mới là chốt (NFR01) | `require_permission` + `RequireRole` |
| Nhật ký chỉ ghi thêm, che PII | Không sửa/xóa được dấu vết; CCCD không rò vào log (NFR02) | `pii_masker.sanitize_audit_payload` |
| Cấu hình trong `CAU_HINH_HE_THONG` | Đổi tên tòa nhà / SMTP không cần sửa mã nguồn | `system_settings.py`, `GET /system/config` |

*Hình:* sơ đồ Use Case nhóm "Xác thực & quản trị" (`docs/06-uml/use-case.md`, mục 1) và sơ đồ thành phần module `identity` + `audit` (`docs/06-uml/component.md`, mục 2)

*Lời nói:* "Điểm khác biệt so với làm bằng Excel: quyền và dấu vết đều là dữ liệu trong CSDL, nên quản trị viên sửa được mà không cần lập trình viên."

---

## Slide 3 – Kiểm thử & số liệu

**Tiêu đề:** Nền tảng chạy đúng ở cả 3 vai trò

- **Đã chạy thật (14/12/2026):** `uv run pytest tests/unit` → **31 passed**; riêng 20 hàm test của phần nền tảng → **20 passed in 0,88 giây**. Cả 16 ca chức năng của phần này **đạt**.
- **Tích hợp:** `test_sprint1_identity_casbin_and_households_e2e` **PASSED** khi có PostgreSQL trong Docker (`BLUEMOON_INTEGRATION_DB_URL`) — kịch bản: ADMIN đăng nhập → tạo TO_TRUONG và KE_TOAN → sai mật khẩu 5 lần bị 403 → ADMIN mở khóa → tạo căn hộ và hộ khẩu → CCCD che theo vai trò → đăng xuất thì token cũ trả 401. Chín ca tích hợp IT-N1-01…09 vì thế đều đạt.
- **Số liệu phần nền tảng:** 14 endpoint · 5 bảng · 53 rule Casbin (ADMIN 9, TO_TRUONG 18, KE_TOAN 26) · 16 khóa cấu hình (8 khóa công khai) · 15 user story · 7 màn hình prototype · **25/66 ca kiểm thử đạt, 0 lỗi**.
- **Việc tiếp theo:** 40 ca giao diện còn chờ dựng đủ frontend + API (`docker compose up -d --build`); bổ sung test cho `change_password` (thu hồi mọi phiên) và `create_user` (trùng email → 409).

*Hình:* bảng kết quả chạy test (`docs/08-kiem-thu/ket-qua/01-nen-tang-dang-nhap.md`) và wireframe `06-nhat-ky-truy-cap.svg`

*Lời nói:* "Toàn bộ 20 hàm test và luồng tích hợp 7 bước đều xanh khi có đủ mã nguồn và PostgreSQL. Phần còn thiếu là 40 ca bấm tay trên giao diện, cần dựng đủ frontend và API."
