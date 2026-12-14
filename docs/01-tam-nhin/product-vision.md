# Tầm nhìn sản phẩm – BlueMoon-FMS

> Người viết: **Nguyễn Văn Lưu (Người 1)** · Nguồn: `docs/D01_Thong_tin_chung_du_an.docx` (Tuyên ngôn dự án), `docs/D02_Dac_ta_yeu_cau_SRS.docx` (SRS), `README.md` của repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`).
> Phạm vi tài liệu: tầm nhìn toàn sản phẩm, đi sâu vào phần **Nền tảng, Đăng nhập & Phân quyền** do Người 1 phụ trách.

---

## 1. Dành cho ai

Ba nhóm người dùng nội bộ, đúng ba mã vai trò mà hệ thống dùng trong `backend/app/config/casbin_model.conf`, `backend/app/seed.py` và ràng buộc `CHECK` của bảng `TAI_KHOAN`:

| Vai trò (mã Casbin) | Là ai | Dùng hệ thống để làm gì | Quyền chính trong phần nền tảng |
|---|---|---|---|
| **ADMIN** | Quản trị viên do Ban quản trị chỉ định | Quản lý tài khoản cán bộ, cấu hình hệ thống, xem nhật ký truy cập | Toàn bộ `/api/v1/admin/*`: tài khoản, chính sách PyCasbin, cấu hình, nhật ký (9 rule trong `seed.py`) |
| **TO_TRUONG** | Tổ trưởng / tổ phó dân phố | Quản lý căn hộ, hộ khẩu, nhân khẩu, tạm trú – tạm vắng | Đăng nhập, đổi mật khẩu; **không** vào được `/quan-tri` (18 rule) |
| **KE_TOAN** | Kế toán / thủ quỹ Ban quản trị | Khoản thu, đợt thu, phiếu thu, nhắc nợ, báo cáo | Đăng nhập, đổi mật khẩu; CCCD chỉ thấy dạng `********2345` (26 rule) |

Ngoài ba nhóm trên còn có các bên liên quan **không trực tiếp đăng nhập**: Ban quản trị (nhà tài trợ, Product Owner – phê duyệt và nghiệm thu), Ban quản lý vận hành (gửi Excel chỉ số điện/nước, danh sách xe), cư dân (nhận phiếu thu giấy và email nhắc nợ). Ba nhóm này hưởng lợi từ dữ liệu do hệ thống tạo ra, không phải người dùng của giao diện quản trị.

## 2. Vấn đề

Chung cư BlueMoon hiện quản lý dân cư và thu phí bằng sổ giấy kết hợp nhiều tệp Excel rời rạc (D01, mục 3). Bốn vấn đề, trong đó hai vấn đề đầu rơi đúng vào phần nền tảng:

1. **Không biết ai sửa số liệu.** Cùng một tệp Excel được nhiều người mở và sửa, không có dấu vết lịch sử nên thiếu minh bạch trước Hội nghị nhà chung cư.
2. **Phân quyền bằng niềm tin.** Chỉ có một mật khẩu dùng chung hoặc không có mật khẩu; người nhập liệu, người thu tiền và người kiểm tra dùng cùng một quyền, không tách được nhiệm vụ.
3. Kế toán mất nhiều thời gian tổng hợp diện tích, số xe, chỉ số điện nước mỗi kỳ và dễ tính nhầm.
4. Nộp tiền nhiều lần hoặc nộp thiếu thì đối soát nợ cũ giữa các tháng rất khó; thông tin tạm trú, tạm vắng cập nhật chậm.

Thêm một ràng buộc pháp lý: số CCCD và ngày sinh là dữ liệu cá nhân nhạy cảm theo Nghị định 13/2023/NĐ-CP, buộc phải phân quyền chặt và ghi nhật ký mọi thao tác (D01 mục "Một số lưu ý & ràng buộc", NFR02 trong D02).

## 3. Sản phẩm là gì

**BlueMoon-FMS** là ứng dụng web nội bộ (không phải ứng dụng cho cư dân) chạy trên trình duyệt, giao diện 100% tiếng Việt, gồm 5 phân hệ theo kiến trúc Modular Hexagonal Monolith: nền tảng & phân quyền, dân cư, thu phí, nhập liệu Excel, báo cáo – giám sát. Hệ thống có 20 Use Case (UC01–UC20), 19 bảng PostgreSQL 16 trong migration `0001_initial_19_tables` (bảng cấu hình `CAU_HINH_HE_THONG` thêm sau ở migration `0002_system_settings_table`).

Phần nền tảng – nơi mọi phân hệ khác dựa vào – gồm 5 khối:

| Khối | Người dùng thấy gì | Code thật |
|---|---|---|
| Đăng nhập & phiên | Trang đăng nhập email + mật khẩu; tự đăng xuất khi rời máy | `POST /api/v1/auth/jwt/login`, `PHIEN_DANG_NHAP`, `useLoginAction.ts`, `authContext.tsx` |
| Tài khoản & vai trò | Bảng tài khoản cán bộ, công tắc khóa, ô đổi vai trò | `GET/POST /api/v1/admin/users`, `PATCH /api/v1/admin/users/{user_id}`, `AdminUsersTab.tsx` |
| Phân quyền | Bảng quy tắc "vai trò – đường dẫn API – phương thức" | `CASBIN_RULE` + `casbin_model.conf` + `/api/v1/admin/casbin-policies` |
| Nhật ký truy cập | Bảng nhật ký lọc theo hành động, đối tượng | `NHAT_KY_TRUY_CAP` + `GET /api/v1/admin/audit-logs` |
| Cấu hình hệ thống | Form cấu hình tên tòa nhà, SMTP, mẫu nhập liệu | `CAU_HINH_HE_THONG` + `/api/v1/admin/settings`, `GET /api/v1/system/config` |

Điểm kỹ thuật đáng chú ý: mật khẩu băm Argon2 (`Argon2PasswordHasher`), phiên là bản ghi thật trong `PHIEN_DANG_NHAP` nên đăng xuất thu hồi **tức thì** (JWT một mình không làm được), quyền kiểm tra theo `keyMatch2(đường dẫn, rule)` + `g(user_id, vai_tro)` nên thêm chức năng mới chỉ cần thêm một rule.

## 4. Lợi ích

| Lợi ích | Với ai | Cách hệ thống bảo đảm |
|---|---|---|
| Mỗi người một tài khoản, một mật khẩu riêng | Cả 3 vai trò | `TAI_KHOAN.email` duy nhất, mật khẩu Argon2, không lưu mật khẩu thô |
| Tách nhiệm vụ rõ ràng | Ban quản trị | 53 rule mặc định trong `seed.py` (ADMIN 9, TO_TRUONG 18, KE_TOAN 26); ADMIN gọi API hộ khẩu bị 403, Tổ trưởng vào `/quan-tri` bị chặn 2 lớp (menu + `RequireRole`) |
| Truy vết được mọi thay đổi | Ban quản trị, Hội nghị nhà chung cư | `NHAT_KY_TRUY_CAP` chỉ ghi thêm; mỗi thao tác ghi `hanh_dong`, `doi_tuong`, `dia_chi_ip`, `du_lieu_thay_doi` đã che CCCD/mật khẩu |
| Dữ liệu nhạy cảm không rò rỉ | Cư dân (chủ dữ liệu) | Chỉ Tổ trưởng giải mã đủ 12 số CCCD; nhật ký và log không chứa CCCD (NFR02) |
| Không phải gõ lại cấu hình khi đổi tên tòa nhà / đổi email gửi | ADMIN | `CAU_HINH_HE_THONG` + `GET /api/v1/system/config` cho trang đăng nhập, không phải sửa mã nguồn |
| Phiên tự đóng khi bỏ máy | Cả 3 vai trò | Hết hạn tuyệt đối 12 giờ, hết hạn do không thao tác 30 phút, cảnh báo trước 2 phút, đăng xuất thu hồi ngay |

## 5. Khác gì cách làm cũ

| Việc | Cách làm cũ (sổ giấy + Excel) | BlueMoon-FMS v1.0 |
|---|---|---|
| Ai được xem dữ liệu gì | Ai mở được tệp thì thấy hết, kể cả CCCD | Ba vai trò, quyền theo từng đường dẫn API + phương thức; sai quyền trả HTTP 403 |
| Biết ai sửa gì | Không biết, chỉ thấy "Last modified by" của Windows | Nhật ký ghi từng thao tác kèm tài khoản, IP, thời điểm, nội dung thay đổi |
| Bảo vệ dữ liệu cá nhân | CCCD nằm trần trong tệp Excel, gửi qua Zalo | CCCD mã hóa AES-256-GCM, che theo vai trò, không ghi vào log |
| Khi nhân sự nghỉ việc | Đổi mật khẩu tệp, vẫn lộ đường dẫn cũ | ADMIN khóa tài khoản trong một công tắc, toàn bộ phiên bị thu hồi |
| Đổi tên tòa nhà / email gửi | Sửa từng mẫu in, từng tệp | Sửa một lần trong "Cài đặt hệ thống", áp dụng toàn hệ thống |
| Tin cậy số liệu | Không có bằng chứng khi bị chất vấn | Nhật ký không sửa, không xóa → đối chiếu được từng thay đổi |

## 6. Năm tính năng chính của v1.0

| # | Tính năng | Use Case | PBI | Bằng chứng trong code |
|---|---|---|---|---|
| 1 | Đăng nhập bằng email + mật khẩu, cấp JWT, khóa 15 phút sau 5 lần sai | UC01 | PBI-01 | `identity/application/use_cases.py::login`, `session_policy.check_login_lockout` |
| 2 | Đổi mật khẩu, đăng xuất thu hồi phiên, hết phiên sau 30 phút không thao tác | UC02 | PBI-02 | `logout`, `change_password`, `is_session_valid`, `authContext.tsx` |
| 3 | Quản lý tài khoản cán bộ: tạo, khóa/mở khóa, đổi vai trò | UC03 | PBI-03 | `create_user`, `update_user`, `AdminUsersTab.tsx` |
| 4 | Phân quyền RBAC bằng PyCasbin lưu trong `CASBIN_RULE`, sửa được trên giao diện | UC03 | PBI-03 | `CasbinPolicyEngine`, `seed.py` (53 rule), `AdminPoliciesTab.tsx` |
| 5 | Nhật ký truy cập & giám sát: tra cứu `NHAT_KY_TRUY_CAP`, mở Grafana | UC18 | PBI-18 | `audit/.../router.py`, `query_audit_logs`, tab "Nhật ký hoạt động" |

Kèm theo là **cấu hình hệ thống** (`CAU_HINH_HE_THONG`, 16 khóa chỉnh được, 8 khóa công khai cho trang đăng nhập). Đây là chức năng phát sinh sau D02 – 20 Use Case không có UC riêng cho nó – nên không tính vào 5 tính năng trên nhưng vẫn thuộc phần Người 1.

## 7. Những gì KHÔNG làm ở v1.0

Theo D01 mục "Ngoài phạm vi" – để dành cho Phase 2:

- Cổng thanh toán trực tuyến qua ngân hàng hoặc ví điện tử (VietQR/VNPay).
- Ứng dụng di động và cổng tự tra cứu dành riêng cho cư dân.
- Hóa đơn điện tử có mã của cơ quan thuế và phân hệ kế toán tổng hợp.

Riêng phần nền tảng, những việc sau **cố ý không làm** trong v1.0 (đã đối chiếu mã nguồn, không có endpoint hay màn hình tương ứng):

- Không có đăng ký tự phục vụ (self-registration): chỉ ADMIN tạo tài khoản qua `POST /api/v1/admin/users`.
- Không có "Quên mật khẩu" / đặt lại mật khẩu qua email: người dùng quên thì ADMIN cấp lại hoặc đổi hộ.
- Không có SSO, LDAP, đăng nhập bằng Google hay xác thực 2 lớp (2FA); NFR01 chỉ yêu cầu email + mật khẩu + JWT.
- Không xóa tài khoản: chỉ khóa bằng `is_active = false` (bảng `TAI_KHOAN` còn bị `ON DELETE RESTRICT` từ `NHAT_KY_TRUY_CAP` và `PHIEN_DANG_NHAP`).
- Không phân quyền đến từng bản ghi (ví dụ "Tổ trưởng chỉ thấy hộ của tòa A"); RBAC chỉ theo đường dẫn API + phương thức.
- Không xuất nhật ký truy cập ra Excel/PDF và không có màn hình sửa/xóa nhật ký; muốn xem log chi tiết thì qua Grafana/Loki.
- Không hỗ trợ nhiều tòa nhà trong một cài đặt: `CAU_HINH_HE_THONG` chỉ giữ một bộ tên tòa nhà / Ban quản trị.
