# Ghi chú đọc hiểu – Phần 2: Dân cư (Căn hộ, Hộ khẩu, Nhân khẩu) + khung giao diện

> Người thực hiện: **Linh (Người 2)** · Nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`)
> Phạm vi: 41 file – module `residence` (phần hộ khẩu, nhân khẩu), khung dự án frontend, trang Hộ khẩu, test dân cư, tài liệu D02.

---

## 1. Domain hộ khẩu – `backend/app/modules/residence/domain/`

**`entities.py`** – các lớp dữ liệu thuần Python (dataclass), không phụ thuộc FastAPI hay SQLAlchemy:

| Lớp | Ý nghĩa | Trường chính |
|---|---|---|
| `Apartment` | Căn hộ | `ma_can_ho`, `tang`, `dien_tich_m2`, `trang_thai` (`TRONG` / `DANG_O`) |
| `Household` | Hộ khẩu | `ma_ho_khau`, `can_ho_id`, `chu_ho_id`, `ngay_lap`, `trang_thai` (`HIEU_LUC` / `DA_DONG`) |
| `HouseholdHistory` | Lịch sử biến động hộ (bất biến – `frozen=True`) | `loai_bien_dong`, `noi_dung`, `nguoi_thuc_hien_id`, `thoi_diem` |
| `Resident` | Nhân khẩu | `ho_ten`, `ngay_sinh`, `gioi_tinh`, CCCD (3 cột mã hóa), `quan_he_chu_ho`, `trang_thai` |
| `TempResidenceRecord` | Tạm trú / tạm vắng (phần của Người 5) | `loai`, `tu_ngay`, `den_ngay`, `trang_thai` |

**`rules.py`** – các quy tắc nghiệp vụ, mỗi quy tắc là một hàm nhỏ, sai thì ném `ValidationError` / `ConflictError`:

| Hàm | Quy tắc |
|---|---|
| `generate_household_code` | Hộ đầu tiên của căn hộ: `HK-<mã căn hộ>`; các hộ sau: `HK-<mã căn hộ>-<số thứ tự>` |
| `ensure_split_target_apartment_available` | **BR01** – tách hộ chỉ được sang căn hộ chưa có hộ khẩu hiệu lực |
| `validate_cccd_format` | CCCD (nếu có) phải đúng 12 chữ số; để trống được (trẻ em) |
| `validate_resident_payload` | Họ tên ≥ 2 ký tự; giới tính ∈ {NAM, NU, KHAC}; trạng thái hợp lệ; ngày sinh không ở tương lai |
| `ensure_resident_status_transition_allowed` | **BR02/BR05** – chủ hộ hiện tại không được chuyển sang `DA_CHUYEN_DI` / `DA_MAT`, phải đổi chủ hộ trước |
| `classify_age_group`, `compute_resident_demographics` | Chia nhóm tuổi 0-5, 6-17, 18-59, 60+ để thống kê dân cư (UC15) |

**Trả lời câu hỏi:** BR01 được kiểm tra ở 2 nơi: (1) trong `rules.py` khi tách hộ, (2) trong `application/apartments_households.py` khi lập hộ mới (căn hộ đã có hộ hiệu lực → lỗi 409), và còn được CSDL chặn lần nữa bằng *partial unique index* `uq_ho_khau_can_ho_hieu_luc`. BR05 (không xóa nhân khẩu) được bảo đảm vì **không có API DELETE nào** cho nhân khẩu; chỉ đổi `trang_thai` sang `DA_CHUYEN_DI` / `DA_MAT`.

## 2. Use case – `backend/app/modules/residence/application/`

- **`ports.py`**: các *interface* (Port) mà use case cần: repository căn hộ, hộ khẩu, nhân khẩu, lịch sử, bộ mã hóa CCCD, Unit of Work, audit log. Use case chỉ biết interface, không biết SQL.
- **`apartments_households.py`** (`ApartmentHouseholdService`):
  - *Tạo căn hộ*: kiểm tra tầng > 0, diện tích > 0, mã căn hộ không trùng → trạng thái `TRONG`.
  - *Lập hộ khẩu mới*: căn hộ phải tồn tại và chưa có hộ hiệu lực (BR01) → kiểm tra CCCD chủ hộ không trùng → tạo hộ `HIEU_LUC` + tạo nhân khẩu chủ hộ `THUONG_TRU` + gán `chu_ho_id` → căn hộ chuyển `DANG_O` → ghi lịch sử `LAP_MOI`. Tất cả trong **1 transaction**.
  - *Đổi chủ hộ*: hộ phải đang hiệu lực; người mới phải thuộc hộ và còn cư trú → đổi `chu_ho_id` → lịch sử `DOI_CHU_HO`.
  - *Tách hộ*: danh sách người tách phải gồm chủ hộ mới, tất cả phải thuộc hộ nguồn; căn hộ đích phải trống (BR01) → tạo hộ mới, chuyển nhân khẩu sang → căn hộ đích `DANG_O` → ghi lịch sử `TACH_HO` (hộ nguồn) và `LAP_MOI` (hộ mới).
- **`residents.py`** (`ResidentService`): thêm / sửa / tra cứu nhân khẩu. CCCD được mã hóa (`_encrypt_unique_cccd`) và kiểm tra trùng bằng HMAC. Hàm `format_cccd_for_role` quyết định hiển thị đủ 12 số hay chỉ `********1234`.
- **`use_cases.py`** (`ResidenceUseCases`): "mặt tiền" gom các service trên, router chỉ gọi lớp này.

## 3. ORM và repository – `adapters/outbound/`

- **`models.py`**: ánh xạ bảng PostgreSQL. Các bảng phần của em:
  - `CAN_HO(id, ma_can_ho UNIQUE, tang > 0, dien_tich_m2 > 0, trang_thai ∈ {DANG_O, TRONG})`
  - `HO_KHAU(id, ma_ho_khau UNIQUE, can_ho_id → CAN_HO, chu_ho_id → NHAN_KHAU (DEFERRABLE), ngay_lap, trang_thai, ghi_chu)` + index duy nhất 1 hộ hiệu lực / căn hộ
  - `LICH_SU_HO_KHAU(id, ho_khau_id, loai_bien_dong ∈ {LAP_MOI, TACH_HO, DOI_CHU_HO, DONG_HO}, noi_dung, nguoi_thuc_hien_id → TAI_KHOAN, thoi_diem)`
  - `NHAN_KHAU(id, ho_khau_id, ho_ten, ngay_sinh, gioi_tinh, so_cccd_enc, so_cccd_hmac, so_cccd_last4, quan_he_chu_ho, email_lien_he, trang_thai)` + index duy nhất CCCD cho người đang cư trú + index 4 số cuối để tìm nhanh
  - File này còn chứa `TAM_TRU_TAM_VANG` (Người 5) và `PHUONG_TIEN` (Người 4).
- Mọi khóa ngoại dùng `ON DELETE RESTRICT` → không xóa được dữ liệu cha khi còn dữ liệu con.
- `chu_ho_id` là khóa ngoại **DEFERRABLE INITIALLY DEFERRED**: vì hộ và chủ hộ tạo cùng lúc (hộ cần chủ hộ, chủ hộ cần hộ), CSDL chỉ kiểm tra khi commit.
- **`apt_household_repos.py`, `pg_repos.py`**: cài đặt các Port bằng SQLAlchemy (truy vấn, lọc, phân trang).

## 4. API – `adapters/inbound/` (tiền tố `/api/v1`)

| Phương thức | Đường dẫn | Chức năng | Vai trò được phép |
|---|---|---|---|
| GET | `/can-ho` | Danh sách căn hộ (lọc trạng thái, tìm mã) | TO_TRUONG, KE_TOAN |
| POST | `/can-ho` | Thêm căn hộ | TO_TRUONG |
| GET | `/ho-khau` | Tra cứu hộ khẩu, phân trang (UC04, UC07) | TO_TRUONG, KE_TOAN |
| POST | `/ho-khau` | Lập hộ khẩu mới kèm chủ hộ | TO_TRUONG |
| GET | `/ho-khau/{id}` | Chi tiết hộ: nhân khẩu + lịch sử | TO_TRUONG, KE_TOAN (CCCD bị che) |
| PATCH | `/ho-khau/{id}` | Sửa ghi chú hộ | TO_TRUONG |
| POST | `/ho-khau/{id}/doi-chu-ho` | Đổi chủ hộ | TO_TRUONG |
| POST | `/ho-khau/{id}/tach-ho` | Tách hộ sang căn hộ trống | TO_TRUONG |
| GET | `/nhan-khau` | Tra cứu nhân khẩu (tên, 4 số cuối CCCD, căn hộ, mã hộ) | TO_TRUONG |
| POST | `/nhan-khau` | Thêm nhân khẩu vào hộ | TO_TRUONG |
| PATCH | `/nhan-khau/{id}` | Sửa / chuyển đi / khai tử nhân khẩu | TO_TRUONG |

(`/nhan-khau/import*` cũng nằm trong `residents_router.py` nhưng là phần import Excel của Người 4.)

Quyền được kiểm tra bởi `require_permission` (PyCasbin) dựa trên đường dẫn + phương thức; danh sách quyền mặc định nằm trong `backend/app/seed.py`. Sai quyền → HTTP 403. `schemas.py` định nghĩa dữ liệu vào/ra (Pydantic), ví dụ `CreateHoKhauRequest(can_ho_id, ngay_lap, ghi_chu, chu_ho{ho_ten, ngay_sinh, gioi_tinh, so_cccd, email_lien_he})`.

## 5. Khung frontend – `frontend/`

- **Cấu hình** (`package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `index.html`): React 18 + TypeScript, build bằng Vite, giao diện Ant Design 5, gọi API bằng axios, quản lý dữ liệu bằng TanStack Query, xử lý ngày bằng dayjs; `openapi-typescript` sinh kiểu dữ liệu từ `docs/openapi.json` vào `src/shared/api/schema.d.ts`.
- **Khung ứng dụng**:
  - `main.tsx` → `App.tsx`: định tuyến các trang `/login`, `/` (Tổng quan), `/ho-khau`, `/tam-tru-vang`, `/thu-phi`, `/quan-tri`; trang không tồn tại → NotFound.
  - `app/authContext.tsx`: lưu người đăng nhập và vai trò; `app/apiClient.ts`: axios gắn token JWT; `app/queryClient.ts`: cấu hình TanStack Query.
  - `shared/components/AppLayout.tsx`: menu trái **thay đổi theo vai trò** – TO_TRUONG thấy "Hộ khẩu & Căn hộ", "Tạm trú / Tạm vắng"; KE_TOAN thấy "Hộ khẩu & Căn hộ" (chỉ xem) và "Thu phí & Phiếu thu"; ADMIN thấy "Quản trị Hệ thống"; ai cũng thấy "Tổng quan".
  - `shared/utils/format.ts`: định dạng ngày `dd/MM/yyyy`, tiền VNĐ.

## 6. Trang Hộ khẩu – `frontend/src/features/residence/`

- **`HouseholdsPage.tsx`**: 2 tab
  - *Hộ khẩu & Căn hộ*: ô tìm theo số căn hộ, mã hộ hoặc tên chủ hộ; bảng Mã hộ khẩu · Căn hộ · Diện tích (m²) · Chủ hộ · Ngày lập · Trạng thái · Thao tác (nút Chi tiết), 10 dòng / trang. Chỉ Tổ trưởng thấy 4 nút **Lập hộ khẩu mới**, **Thêm căn hộ**, **Nhập từ Excel** (phần Người 4), **Xuất Excel Dân cư** (phần Người 5).
  - *Tra cứu Nhân khẩu* (chỉ Tổ trưởng thấy tab này): ô tìm "họ tên, 4 số cuối CCCD, căn hộ hoặc mã hộ", lọc trạng thái cư trú; bảng Căn hộ · Mã hộ · Họ tên · Quan hệ · Ngày sinh · CCCD · Trạng thái.
- **`HouseholdDetailDrawer.tsx`**: ngăn kéo chi tiết hộ, tab *Nhân khẩu (n)* và *Lịch sử biến động (n)*; nút Thêm nhân khẩu, Đổi chủ hộ, Tách hộ.
- **`HouseholdActionModals.tsx`**: hộp thoại Thêm căn hộ (mã, tầng, diện tích) · Lập hộ khẩu mới kèm chủ hộ (căn hộ trống, ngày lập, họ tên, ngày sinh, giới tính, CCCD, email nhận nhắc nợ) · Đổi chủ hộ (chủ hộ mới, lý do) · Tách hộ (căn hộ đích đang trống, nhân khẩu chuyển sang, chủ hộ mới, ngày lập).
- **`ResidentActionModals.tsx`**: hộp thoại "Thêm nhân khẩu vào hộ" (họ tên, ngày sinh, giới tính, quan hệ với chủ hộ, CCCD – để trống nếu là trẻ em, email, trạng thái cư trú) và "Cập nhật nhân khẩu" (các ô như trên trừ email, thêm "Lý do biến động" khi chuyển đi / khai tử).
- `useHouseholdsData.ts`: các hook gọi API; `residenceTypes.ts`: kiểu dữ liệu và màu nhãn trạng thái.

## 7. Kiểm thử dân cư

| Test | Kiểm tra |
|---|---|
| `test_household_code_and_split_rule` | Sinh mã `HK-A101`, `HK-A101-2`; tách hộ vào căn đã có hộ → `ConflictError` (BR01) |
| `test_resident_validation_and_br05_rules` | CCCD 12 số được chấp nhận, CCCD trống → None, CCCD "12345" → lỗi; ngày sinh tương lai → lỗi; chủ hộ không được chuyển đi; thành viên thường được khai tử |
| `test_temp_residence_rules_and_demographics` | Ngày tạm trú hợp lệ, gia hạn, phân nhóm tuổi thống kê (dùng chung `rules.py`) |
| `test_excel_migration_templates_and_parser` | Mẫu Excel nhập dân cư (phần của Người 4, nằm chung file test) |
| `test_session_idle_timeout_and_lockout`, `test_password_strength_and_audit_sanitization` | Phần đăng nhập (Người 1) nằm chung file `test_residence_and_identity.py` |
| `test_sprint1_e2e` (integration) | Luồng thật với PostgreSQL: đăng nhập 3 vai trò, ADMIN gọi `/ho-khau` bị 403, tạo căn hộ, lập hộ, lập trùng → 409, KE_TOAN xem chi tiết hộ thấy CCCD bị che, đăng xuất → token hết hiệu lực |

Kết quả chạy thật: xem `docs/08-kiem-thu/ket-qua/02-dan-cu.md`.

## 8. Tóm tắt tài liệu D02 – Đặc tả yêu cầu (SRS) v1.2

- **4 tác nhân**: Người dùng chung, Quản trị viên (ADMIN), Tổ trưởng (TO_TRUONG – vai trò duy nhất xem đủ 12 số CCCD), Kế toán (KE_TOAN).
- **20 Use Case** chia 3 nhóm: Xác thực & quản trị (UC01–03, UC18) · Quản lý cư dân (UC04–07, UC15, UC16, UC20) · Quản lý thu phí (UC08–14, UC17, UC19). Chi tiết: `docs/02-backlog/product-backlog.md`.
- **8 quy tắc nghiệp vụ**: BR01 mỗi căn hộ tối đa 1 hộ hiệu lực · BR02 mỗi hộ đúng 1 chủ hộ · BR03 khoản bắt buộc tự sinh công nợ · BR04 không xóa khoản thu / đợt thu / phiếu thu · BR05 không xóa nhân khẩu, chỉ đổi trạng thái · BR06 phân tách nhiệm vụ giữa các vai trò · BR07 snapshot đơn giá khi tạo đợt thu · BR08 nhắc nợ chỉ gửi hộ còn nợ, có giới hạn tốc độ.
- **9 yêu cầu phi chức năng** NFR01–NFR09: bảo mật (JWT, Argon2, khóa 15 phút, hết phiên 30 phút), mã hóa CCCD, hiệu năng, sao lưu…
- 4 hình minh họa: kiến trúc tổng thể, Use Case tổng quan, sequence UC10, ERD.

---

## 9. Tổng kết

**Phần của em gồm:** toàn bộ nghiệp vụ căn hộ – hộ khẩu – nhân khẩu (7 nhóm API, 11 endpoint), 4 bảng CSDL, trang Hộ khẩu (5 màn hình / hộp thoại), khung dự án frontend và tài liệu yêu cầu D02.

**Luồng chính:** Tổ trưởng thêm căn hộ → lập hộ khẩu kèm chủ hộ (căn hộ chuyển "Đang ở") → thêm nhân khẩu → khi cần thì đổi chủ hộ hoặc tách hộ sang căn trống → mọi thay đổi được ghi vào lịch sử biến động; Kế toán chỉ được xem, CCCD bị che.

**3 điều học được:**
1. **Kiến trúc Hexagonal**: quy tắc nghiệp vụ (`domain/`) viết bằng Python thuần nên test được ngay không cần CSDL; muốn đổi CSDL chỉ cần viết adapter mới.
2. **Bảo vệ dữ liệu nhiều lớp**: một quy tắc như BR01 được kiểm tra ở cả code lẫn ràng buộc CSDL; CCCD được mã hóa, tìm kiếm bằng HMAC và 4 số cuối, hiển thị theo vai trò.
3. **Không xóa dữ liệu nghiệp vụ**: thay vì DELETE thì đổi trạng thái và lưu lịch sử – giúp tra cứu lại và kiểm toán.
