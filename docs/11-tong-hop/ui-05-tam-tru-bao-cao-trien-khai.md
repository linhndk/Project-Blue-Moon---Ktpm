# Tổng hợp giao diện – Phần Tạm trú/vắng & Dashboard Tổng quan

> Người viết: **Đỗ Tuấn Anh (Người 5)** · Mã nguồn: `frontend/src/features/residence/TempResidence*.tsx`, `useTempResidenceData.ts`, `frontend/src/features/dashboard/` · Wireframe: `docs/05-prototype/05-tam-tru-bao-cao-trien-khai/`

| # | Màn hình / thành phần | File | Vai trò | Nội dung chính | Ảnh |
|---|---|---|---|---|---|
| 1 | Trang **Quản lý Tạm trú & Tạm vắng** (`/tam-tru-vang`) | `frontend/src/features/residence/TempResidencePage.tsx` | `TO_TRUONG` | Thanh tìm kiếm (tên, căn hộ, 4 số cuối CCCD), lọc Loại/Trạng thái, công tắc "Sắp hết hạn (≤ 7 ngày)", bảng 8 cột (10 dòng/trang), nút **Đăng ký mới**, nút **Gia hạn** và **Kết thúc** (`Popconfirm`) | Xem prototype `01-tam-tru-tam-vang.svg` |
| 2 | Hộp thoại **Đăng ký Tạm trú / Tạm vắng** | `frontend/src/features/residence/TempResidenceModals.tsx` | `TO_TRUONG` | Chọn radio `TAM_TRU` / `TAM_VANG`; nhập căn hộ, họ tên, CCCD, checkbox *Người thuê dài hạn* (mở ô ngày sinh & giới tính) hoặc chọn cư dân tạm vắng; chọn khoảng ngày và lý do | Xem prototype `02-dang-ky-gia-han-tttv.svg` |
| 3 | Hộp thoại **Gia hạn hồ sơ** | `frontend/src/features/residence/TempResidenceModals.tsx` | `TO_TRUONG` | Điền sẵn *Đến ngày mới* và *Lý do cập nhật*, gọi `PATCH /tam-tru-vang/{id}` | Xem prototype `02-dang-ky-gia-han-tttv.svg` |
| 4 | Trang **Tổng quan Hệ thống** – góc nhìn **Tổ trưởng** (`/`) | `frontend/src/features/dashboard/DashboardPage.tsx` | `TO_TRUONG` | 4 KPI (Hộ khẩu hiệu lực, Nhân khẩu đang cư trú, Tạm trú/Tạm vắng hiệu lực, Sắp hết hạn ≤ 7 ngày) + 3 khối phân tích (trạng thái cư trú, giới tính, 4 nhóm tuổi) | Xem prototype `03-dashboard-to-truong.svg` |
| 5 | Trang **Tổng quan Hệ thống** – góc nhìn **Kế toán** (`/`) | `frontend/src/features/dashboard/DashboardPage.tsx` | `KE_TOAN` | 4 KPI tiền VNĐ (Tổng phải thu, Tổng đã thu, Công nợ còn lại, Tỷ lệ thu `%`) + bảng *Tình hình thu phí theo Đợt* + bảng *Hộ còn nợ nhiều nhất* | Xem prototype `04-dashboard-ke-toan.svg` |
| 6 | Trang **Tổng quan Hệ thống** – góc nhìn **Quản trị viên** (`/`) | `frontend/src/features/dashboard/DashboardPage.tsx` | `ADMIN` | 3 KPI (Tổng tài khoản, Đang hoạt động, Nhật ký hoạt động) + nút **Mở trang Quản trị Hệ thống** | — |
| 7 | Hook dữ liệu (`useTempResidenceData`, `useDashboardData`) | `useTempResidenceData.ts`, `useDashboardData.ts` | Dùng chung | TanStack Query v5 (`useQuery`/`useMutation`), tự làm mới cache liên quan và hiển thị `Alert` khi mất kết nối `/health` | — |
