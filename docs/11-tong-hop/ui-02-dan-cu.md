# Tổng hợp giao diện – Phần Dân cư

> Người viết: **Linh (Người 2)** · Mã nguồn: `frontend/src/features/residence/` · Wireframe: `docs/05-prototype/02-dan-cu/`

| # | Màn hình / thành phần | File | Ai thấy | Nội dung chính | API |
|---|---|---|---|---|---|
| 1 | Trang "Hộ khẩu & Căn hộ" – tab Hộ khẩu | `HouseholdsPage.tsx` | Tổ trưởng, Kế toán | Ô tìm; bảng 7 cột; 10 dòng / trang; nút Lập hộ khẩu mới, Thêm căn hộ, Nhập từ Excel, Xuất Excel Dân cư (chỉ Tổ trưởng) | `GET /ho-khau` |
| 2 | Tab "Tra cứu Nhân khẩu" | `HouseholdsPage.tsx` | Tổ trưởng | Tìm theo họ tên / 4 số cuối CCCD / căn hộ / mã hộ; lọc trạng thái cư trú; nút Sửa | `GET /nhan-khau` |
| 3 | Ngăn kéo "Chi tiết Hộ khẩu" | `HouseholdDetailDrawer.tsx` | Tổ trưởng, Kế toán | Mã hộ, căn hộ, ngày lập, ghi chú; tab Nhân khẩu (n), Lịch sử biến động (n); nút Thêm nhân khẩu / Đổi chủ hộ / Tách hộ (Tổ trưởng, hộ đang hiệu lực) | `GET /ho-khau/{id}` |
| 4 | Modal "Thêm căn hộ mới" | `HouseholdActionModals.tsx` | Tổ trưởng | Mã căn hộ, Tầng, Diện tích (m²) | `POST /can-ho` |
| 5 | Modal "Lập hộ khẩu mới kèm Chủ hộ" | `HouseholdActionModals.tsx` | Tổ trưởng | Căn hộ trống, ngày lập, thông tin chủ hộ, CCCD, email, ghi chú | `GET /can-ho?trang_thai=TRONG`, `POST /ho-khau` |
| 6 | Modal "Đổi chủ hộ (DOI_CHU_HO)" | `HouseholdActionModals.tsx` | Tổ trưởng | Chủ hộ mới, lý do | `POST /ho-khau/{id}/doi-chu-ho` |
| 7 | Modal "Tách hộ sang căn hộ trống (TACH_HO)" | `HouseholdActionModals.tsx` | Tổ trưởng | Căn hộ đích, nhân khẩu chuyển sang, chủ hộ mới, ngày lập | `POST /ho-khau/{id}/tach-ho` |
| 8 | Modal "Thêm nhân khẩu vào hộ" | `ResidentActionModals.tsx` | Tổ trưởng | Họ tên, ngày sinh, giới tính, quan hệ, CCCD, email, trạng thái | `POST /nhan-khau` |
| 9 | Modal "Cập nhật nhân khẩu" | `ResidentActionModals.tsx` | Tổ trưởng | Như trên + lý do biến động | `PATCH /nhan-khau/{id}` |

**Thành phần dùng chung (khung ứng dụng):**
- `shared/components/AppLayout.tsx` – thanh trên + menu trái theo vai trò + đổi mật khẩu.
- `app/apiClient.ts` – axios gắn JWT; `app/queryClient.ts` – TanStack Query; `app/authContext.tsx` – trạng thái đăng nhập.
- `useHouseholdsData.ts` – các hook `useQuery` / `useMutation`, tự làm mới danh sách sau khi thêm / sửa.
- `residenceTypes.ts` – kiểu dữ liệu và bảng màu nhãn trạng thái (Hiệu lực xanh, Đã chuyển đi xám…).

**Nguyên tắc giao diện:** giao diện ẩn nút theo vai trò để dễ dùng, nhưng **quyền thật được backend kiểm tra** (Casbin); dù gọi API trực tiếp vẫn bị 403.
