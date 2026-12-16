# Ghi chú đọc hiểu – Phần 4: Phương tiện, Chỉ số, Import Excel & Kiểm thử

> Người thực hiện: **Trần Bảo Khanh (NGười 4)** · Nguồn đọc: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`)
> Phạm vi: 30 file - module `billing`, module `residence` khung dự án frontend, tài liệu D04.

---

## 1. Application và Domain tính phí

- **`excel_imports.py`** **(Quy tắc kiểm tra dữ liệu Excel)**: Chứa các quy tắc chuẩn hóa và kiểm tra hợp lệ dữ liệu đọc từ bảng tính Excel cho 3 nhóm: phương tiện gửi xe, chỉ số công tơ dịch vụ và công nợ tồn đầu kỳ. Tệp này chuẩn hóa chữ hoa/thường, kiểm tra định dạng ngày, kỳ tháng, giá trị số, phát hiện trùng biển số và trả về danh sách lỗi theo từng dòng/cột nếu dữ liệu chưa đạt.
- **`vehicles_meters.py`** **(Quản lý phương tiện và chỉ số dịch vụ)**: Cung cấp các nghiệp vụ quản lý xe gửi tại chung cư (xem danh sách, đăng ký mới, hủy đăng ký, nhập hàng loạt từ Excel) và chỉ số công tơ hàng tháng (tạo mẫu Excel, xem danh sách, ghi/cập nhật từng bản ghi, nhập hàng loạt từ Excel), kèm ghi nhật ký thao tác.
- **`opening_debt_import.py`** **(Nhập công nợ tồn đầu kỳ)**: Xử lý nghiệp vụ đưa các khoản nợ còn tồn trước thời điểm hệ thống đi vào vận hành chính thức (trước Go-live) vào hệ thống tính phí thông qua tệp Excel, hỗ trợ chạy thử (`dry_run`) trước khi lưu thật và ghi nhật ký thao tác.

### Chỉ số điện / nước được ghi như thế nào?

Chỉ số dịch vụ (áp dụng cho điện, nước và internet) được ghi nhận theo từng căn hộ và từng kỳ tháng theo hai cách: **nhập/cập nhật trực tiếp** hoặc **nhập hàng loạt từ Excel**.
- **Các thông tin bắt buộc**: Mã căn hộ, kỳ tháng (định dạng `YYYY-MM`, ví dụ `2026-11`), loại dịch vụ (`DIEN`, `NUOC` hoặc `INTERNET`), chỉ số cũ và chỉ số mới; có thể kèm thêm ghi chú gói (`ghi_chu_goi`).
- **Điều kiện hợp lệ của chỉ số**: Chỉ số cũ phải lớn hơn hoặc bằng `0`, và chỉ số mới phải lớn hơn hoặc bằng chỉ số cũ. Lượng tiêu thụ được tính bằng hiệu giữa chỉ số mới và chỉ số cũ.
- **Cơ chế ghi / cập nhật**: Khi ghi nhận cho một căn hộ, kỳ tháng và loại dịch vụ, hệ thống thực hiện thao tác cập nhật nếu đã tồn tại hoặc tạo mới nếu chưa có. Nếu nhập qua Excel, hệ thống kiểm tra mã căn hộ có tồn tại hay không; ở chế độ chạy thử, hệ thống chỉ kiểm tra và báo cáo kết quả mà chưa ghi vào dữ liệu chính thức.

### Nhập công nợ tồn đầu kỳ là gì?

**Nhập công nợ tồn đầu kỳ** là việc đưa số dư nợ còn lại của các hộ gia đình phát sinh từ trước khi hệ thống vận hành chính thức (trước Go-live) vào hệ thống quản lý thu phí.
- **Dữ liệu đầu vào từ Excel**: Mỗi dòng cần có mã căn hộ, mã hộ khẩu, số tiền tồn nợ (VNĐ) và ngày chốt sổ, có thể kèm diễn giải. Hệ thống kiểm tra định dạng số tiền (không âm) và ngày chốt sổ hợp lệ, đồng thời đối chiếu mã hộ khẩu có tồn tại trong hệ thống hay không. Những dòng có số tiền tồn nợ lớn hơn 0 và hợp lệ mới được đưa vào danh sách xử lý.
- **Cách hệ thống ghi nhận**: Nếu không phải chạy thử và không có lỗi, hệ thống sẽ tìm hoặc tạo khoản thu mang tên *"Công nợ tồn đầu kỳ"*, tạo một đợt thu riêng mang tên *"Công nợ tồn đầu kỳ trước Go-live"* theo tháng của ngày chốt sổ, gắn khoản thu vào đợt thu đó và tạo bản ghi công nợ ở trạng thái chưa nộp cho từng hộ khẩu tương ứng.

## 2. Adapters tính phí

- **`context_repos.py`**: Triển khai các lớp truy vấn và lưu trữ dữ liệu trên PostgreSQL thông qua SQLAlchemy (`PostgresHouseholdContextQuery`, `PostgresVehicleRepository`, `PostgresMeterReadingRepository`), phục vụ tra cứu căn hộ/hộ khẩu, thống kê/quản lý phương tiện (`DANG_GUI`, `DA_HUY`) và ghi/cập nhật chỉ số dịch vụ theo kỳ.
- **`excel_adapter.py`**: Triển khai bộ đọc và tạo file Excel (`OpenpyxlBillingParser` cùng các hàm hỗ trợ), gọi hàm mở file an toàn (`open_safe_excel_sheet`), kiểm tra dữ liệu phương tiện, chỉ số công tơ, công nợ tồn đầu kỳ, và sinh file Excel mẫu nhập chỉ số (`Mau_ChiSo_DienNuocInternet.xlsx`).
- **`vehicles_meters_router.py`**: Khai báo các endpoint HTTP (FastAPI) cho phương tiện, chỉ số điện/nước/Internet và nhập công nợ tồn đầu kỳ; kiểm tra quyền truy cập, đọc file Excel tải lên (`read_validated_xlsx`), gọi tầng nghiệp vụ và trả về kết quả/báo cáo.

### Danh sách API (Đường dẫn & Chức năng):

Các route sau được định nghĩa trên `router` của `vehicles_meters_router.py` (tiền tố module/router nếu có được gắn ở cấp ứng dụng bên ngoài; tất cả đều yêu cầu xác thực/phân quyền qua `require_permission`):

| **Phương thức & Đường dẫn** | **Chức năng chính** |
|---|---|
| `GET /phuong-tien` | Liệt kê và lọc phương tiện theo `ho_khau_id`, `loai_xe`, `trang_thai` hoặc từ khóa `q` (biển số, mã căn hộ). |
| `POST /phuong-tien` | Đăng ký phương tiện mới (`XE_MAY`, `O_TO`, `XE_DIEN`) cho hộ khẩu, kiểm tra không trùng biển số đang gửi. |
| `PATCH /phuong-tien/{vehicle_id:int}` | Ngưng gửi / hủy đăng ký phương tiện bằng cách chuyển trạng thái sang `DA_HUY`. |
| `POST /phuong-tien/import` | Nhập hàng loạt phương tiện từ tệp Excel tải lên (`dry_run` mặc định `true`). |
| `GET /chi-so` | Tra cứu danh sách chỉ số điện/nước/Internet theo `ky_thang`, `loai_dich_vu`, `q` (mã căn hộ), kèm cột tính sẵn lượng tiêu thụ (`chi_so_moi` `-` `chi_so_cu`). |
| `POST /chi-so` | Nhập mới hoặc cập nhật chỉ số dịch vụ cho 1 căn hộ theo (`can_ho_id`, `ky_thang`, `loai_dich_vu`). |
| `GET /chi-so/template` | Tải tệp Excel mẫu nhập chỉ số (`.xlsx`), có thể bật/tắt dòng dữ liệu mẫu (`include_samples`) theo tham số hoặc cấu hình hệ thống. |
| `POST /chi-so/import` | Nhập hàng loạt chỉ số điện/nước/Internet từ tệp Excel (`dry_run` mặc định `true`). |
| `POST /dot-thu/import-ton-dau-ky` | Nhập công nợ tồn đầu kỳ trước Go-live từ tệp Excel và tạo đợt thu chốt số dư đầu kỳ (`dry_run` mặc định `true`). |

### Cơ chế báo lỗi khi tệp Excel sai

Khi nhập từ Excel, lỗi có thể phát sinh ở bước đọc file/cấu trúc sheet hoặc ở bước kiểm tra từng dòng dữ liệu và đối chiếu cơ sở dữ liệu:
- **Lỗi đọc/mở file hoặc thiếu cột bắt buộc**: Các route import gọi `read_validated_xlsx(file)` và `open_safe_excel_sheet(...)` (nằm trong `app.shared.adapters.files.excel_guard`, không có trong các tệp đính kèm) trước khi kiểm tra từng dòng. Nếu file không hợp lệ hoặc thiếu header bắt buộc theo chuẩn của từng loại (`VEHICLE_REQUIRED_HEADERS`, `METER_REQUIRED_HEADERS`, `OPENING_DEBT_REQUIRED_HEADERS`), ngoại lệ từ tầng kiểm tra file sẽ được ném ra.
- **Lỗi dữ liệu trên từng dòng** (**`BillingImportError`**): Với các dòng không đạt quy tắc nghiệp vụ, hệ thống gom lỗi vào danh sách `errors`, mỗi phần tử gồm `row_number` (số dòng), `field` (tên cột/trường) và `message` (thông báo lỗi tiếng Việt), ví dụ:
    - Thiếu mã căn hộ (`ma_can_ho`) hoặc không tìm thấy căn hộ / chưa có hộ khẩu hiệu lực / không thấy hộ khẩu (`ma_ho_khau`) trong DB.
    - Loại xe không thuộc `XE_MAY`, `O_TO`, `XE_DIEN`; biển số không hợp lệ hoặc trùng biển số trên file / đang gửi trong hệ thống.
    - Ngày (`ngay_bat_dau`, `ngay_chot_so`) sai định dạng.
    - Kỳ tháng (`ky_thang`) không khớp dạng `YYYY-MM` hoặc loại dịch vụ không thuộc `DIEN`, `NUOC`, `INTERNET`.
    - Chỉ số cũ `< 0`, chỉ số mới `< chỉ số cũ`, hoặc số tiền tồn nợ (`so_tien_ton_no_vnd`) không hợp lệ / `< 0`.
- **Cấu trúc phản hồi và hành vi commit**: Các API import trả về **`BillingImportResponse`** (được dựng từ `build_import_report(...)`) gồm các thông tin như `dry_run`, `committed`, `total_rows`, `imported_count` và danh sách `errors`. Khi có lỗi (`errors` không rỗng) hoặc khi `dry_run=True`, hệ thống không commit dữ liệu vào DB (`committed=False`) và đặt `imported_count=0` (nếu có lỗi).

## 3. Adapters hộ khẩu

- **`excel_migration.py`**: Định nghĩa danh sách cột chuẩn cho các mẫu nhập/di chuyển dữ liệu (`RESIDENCE_IMPORT_HEADERS`, `VEHICLE_TEMPLATE_HEADERS`, `OPENING_DEBT_TEMPLATE_HEADERS`), tên file mẫu (`TEMPLATE_FILENAMES`), cấu trúc dữ liệu dòng đã phân tích và các hàm kiểm tra hợp lệ từng dòng dữ liệu dân cư theo quy tắc domain.
- **`excel_adapter.py`**: Triển khai bộ đọc và tạo file Excel cho phân hệ cư dân (`OpenpyxlResidenceParser` và các hàm hỗ trợ), mở sheet an toàn qua `open_safe_excel_sheet`, gọi kiểm tra dữ liệu dân cư, đồng thời sinh file `.xlsx` kèm định dạng, quy tắc xác thực dữ liệu (`DataValidation`) và sheet hướng dẫn Huong_dan cho cả 3 loại mẫu (`residence`, `vehicle`, `opening_debt`).
- **`resident_import.py`**: Triển khai dịch vụ `ResidentImportService` để điều phối toàn bộ quy trình nhập dữ liệu căn hộ, hộ khẩu và nhân khẩu từ Excel: kiểm tra trùng CCCD với dữ liệu đang cư trú, tạo báo cáo chạy thử (`dry_run`), gom nhóm theo mã căn hộ, tạo mới căn hộ/hộ khẩu (nếu chưa có) và nhân khẩu trong một giao dịch (`uow`), cập nhật chủ hộ/trạng thái căn hộ, ghi lịch sử hộ khẩu và ghi nhật ký thao tác.

### File Excel dân cư

Tệp nhập dữ liệu dân cư (`01_CanHo_HoKhau_NhanKhau.xlsx`) cần 11 cột sau:
- `ma_can_ho`: Mã căn hộ
- `tang`: Số tầng
- `dien_tich_m2`: Diện tích căn hộ tính theo mét vuông
- `ngay_lap`: Ngày lập hộ khẩu
- `ho_ten`: Họ và tên nhân khẩu
- `ngay_sinh`: Ngày sinh
- `gioi_tinh`: Giới tính
- `so_cccd`: Số căn cước công dân (để trống nếu chưa có)
- `quan_he_chu_ho`: Quan hệ với chủ hộ
- `email_lien_he`: Địa chỉ email liên hệ (tùy chọn)
- `trang_thai`: Trạng thái cư trú đầu kỳ

### Kiểm tra trước khi lưu

Hệ thống thực hiện kiểm tra từ tầng đọc file, kiểm tra từng dòng dữ liệu đến kiểm tra đối chiếu với cơ sở dữ liệu trước khi ghi nhận chính thức:
- **Cấu trúc tệp và cột bắt buộc**: Mở file qua `open_safe_excel_sheet` để đảm bảo tồn tại đủ các cột theo `RESIDENCE_IMPORT_HEADERS`.
- **Kiểm tra hợp lệ trên từng dòng (`_parse_single_residence_row`)**:
    - `ma_can_ho`: Chuẩn hóa in hoa, độ dài tối thiểu 2 ký tự.
    - `tang` và `dien_tich_m2`: `tang` phải là số nguyên lớn hơn `0`; `dien_tich_m2` phải là số thập phân lớn hơn `0`.
    - `ngay_lap` và `ngay_sinh`: Hỗ trợ định dạng `dd/MM/yyyy,` `yyyy-MM-dd` hoặc `dd-MM-yyyy`; riêng `ngay_sinh` không được là ngày trong tương lai.
    - `ho_ten`: Độ dài tối thiểu 2 ký tự.
    - `gioi_tinh`: Phải thuộc nhóm giá trị hợp lệ (`VALID_GENDERS`, như `NAM`, `NU`, `KHAC`).
    - `so_cccd`: Kiểm tra định dạng qua `validate_cccd_format` (nếu có giá trị) và không được trùng với số CCCD đã xuất hiện ở dòng khác trong cùng tệp Excel.
    - `trang_thai`: Nếu bỏ trống thì mặc định `THUONG_TRU`; giá trị phải nằm trong danh sách trạng thái cư trú hợp lệ (`ACTIVE_RESIDENT_STATUSES`).
- **Kiểm tra đối chiếu CSDL và chế độ `dry_run`**:
    - Mã hóa/băm CCCD qua `self._crypto.encrypt(...)` và kiểm tra xem số CCCD đã tồn tại trong CSDL đang cư trú hay chưa (`exists_active_cccd_hmac`).
    - Nếu `dry_run=True` hoặc danh sách lỗi (`errors`) không rỗng, hệ thống không lưu vào CSDL (`committed=False`) và trả về báo cáo kiểm tra kèm chi tiết lỗi (`row_number`, `field`, `message`). Chỉ khi dry_run=False và không có lỗi, hệ thống mới tạo căn hộ/hộ khẩu/nhân khẩu và commit giao dịch.

## 4. File mẫu

- **`01_CanHo_HoKhau_NhanKhau.xlsx` (Dữ liệu căn hộ, hộ khẩu và nhân khẩu)**: Dùng để nhập hàng loạt thông tin căn hộ (mã căn hộ, tầng, diện tích), lập hộ khẩu (ngày lập, quan hệ chủ hộ) và danh sách nhân khẩu (họ tên, ngày sinh, giới tính, số CCCD, email liên hệ, trạng thái cư trú đầu kỳ) khi đưa dữ liệu cư dân lên hệ thống.
- **`02_PhuongTien.xlsx` (Dữ liệu phương tiện gửi xe)**: Dùng để nhập danh sách phương tiện đăng ký gửi tại chung cư (mã căn hộ, loại xe `XE_MAY` / `O_TO` / `XE_DIEN`, biển số, ngày bắt đầu gửi, ghi chú) cho các hộ khẩu.
- **`03_CongNo_TonDauKy.xlsx` (Dữ liệu công nợ tồn đầu kỳ)**: Dùng để nhập số dư công nợ còn tồn trước thời điểm hệ thống vận hành chính thức (trước Go-live), gồm mã căn hộ, mã hộ khẩu, tên chủ hộ, số tiền tồn nợ (VNĐ), ngày chốt sổ và diễn giải để tạo đợt thu chốt số dư đầu kỳ.

## 5. Tab phương tiện, chỉ số và import dân cư

- **`VehiclesAndMetersTab.tsx`**: Component gốc của tab quản lý phương tiện và chỉ số, giữ trạng thái tìm kiếm/lọc (`vehQ`, `meterKy`), trạng thái mở modal (`vehModalOpen`, `meterModalOpen`, `importKind`), gọi hook dữ liệu `useVehiclesMetersData` và ghép nối `VehiclesSection`, `MetersSection` cùng `VehiclesMetersModals`.
- **`VehiclesSection.tsx`**: Hiển thị khu vực quản lý phương tiện gửi xe (nút tải/nhập Excel, nút đăng ký xe mới, ô tìm kiếm biển số hoặc căn hộ, và bảng danh sách phương tiện gồm căn hộ, mã hộ, loại xe, biển số, ngày bắt đầu, trạng thái `Đang gửi` / `Đã hủy`, cùng thao tác `Ngưng gửi` có hộp thoại xác nhận).
- **`MetersSection.tsx`**: Hiển thị khu vực chỉ số Điện, Nước & Gói Internet (nút tải file mẫu `Mau_ChiSo_DienNuocInternet.xlsx`, nút nhập từ Excel, nút nhập chỉ số lẻ, ô lọc theo kỳ tháng và bảng liệt kê căn hộ, kỳ tháng, dịch vụ, chỉ số cũ/mới, lượng tiêu thụ, gói cước/ghi chú).
- **`VehiclesMetersModals.tsx`**: Chứa 3 modal phục vụ thao tác trên phương tiện và chỉ số: modal đăng ký phương tiện mới, modal nhập/cập nhật chỉ số dịch vụ (đổi trường nhập theo loại dịch vụ: tên gói Internet khi chọn `INTERNET`, hoặc chỉ số cũ/mới cho các dịch vụ còn lại), và modal import Excel (hỗ trợ chọn tệp `.xlsx`, chạy kiểm tra trước `dryRun: true`, xác nhận nhập `dryRun: false`, hiển thị thông báo kết quả và bảng chi tiết lỗi).
- **`ResidenceImportModal.tsx`**: Chứa modal nhập dữ liệu dân cư từ Excel, cho phép tải 3 tệp mẫu chuẩn (`01. Căn hộ – Hộ khẩu – Nhân khẩu`, `02. Phương tiện`, `03. Công nợ tồn đầu kỳ`), chọn tệp `.xlsx`, chạy kiểm tra trước hoặc xác nhận nhập chính thức, và hiển thị số lượng căn hộ/hộ khẩu/nhân khẩu tạo mới hoặc danh sách lỗi.

### Các màn hình phương tiện, chỉ số, import Excel

Màn hình / Khu vực Phương tiện gửi xe (`VehiclesSection` + Modal đăng ký)
- **Thanh công cụ & tìm kiếm**: Có tiêu đề *"Quản lý Phương tiện gửi xe"*, nút *"Nhập từ Excel"*, nút *"Đăng ký xe mới"* và ô tìm kiếm theo biển số xe hoặc căn hộ.
- **Bảng danh sách phương tiện**: Phân trang mặc định 6 dòng/trang, hiển thị căn hộ, mã hộ, loại xe (*Xe máy*, *Ô tô*, *Xe điện*), biển số, ngày bắt đầu gửi (định dạng ngày VN), trạng thái (*Đang gửi* màu xanh, *Đã hủy* mặc định) và nút *"Ngưng gửi"* (kèm xác nhận `Popconfirm`) cho xe đang gửi.
- **Modal đăng ký phương tiện mới**: Cho phép chọn hộ khẩu (tìm kiếm theo mã căn hộ hoặc mã hộ khẩu), chọn loại xe (`XE_MAY`, `O_TO`, `XE_DIEN`), nhập biển số (tối thiểu 4 ký tự) và chọn ngày bắt đầu gửi.

Màn hình / Khu vực Chỉ số Điện, Nước & Gói Internet (`MetersSection` + Modal nhập chỉ số)
- **Thanh công cụ & lọc kỳ**: Có tiêu đề *"Chỉ số Điện, Nước & Gói Internet"*, nút *"Tải file mẫu"* (tải `/chi-so/template` về tệp `Mau_ChiSo_DienNuocInternet.xlsx`), nút *"Nhập từ Excel"*, nút *"Nhập chỉ số lẻ"* và ô tìm kiếm/lọc theo kỳ tháng.
- **Bảng danh sách chỉ số**: Phân trang mặc định 8 dòng/trang, gồm căn hộ, kỳ tháng, dịch vụ, chỉ số cũ, chỉ số mới, tiêu thụ và gói cước / ghi chú.
- **Modal nhập / cập nhật chỉ số dịch vụ**: Chọn căn hộ, nhập kỳ tháng (mặc định tháng hiện tại `YYYY-MM`), chọn dịch vụ (*Điện*, *Nước*, *Internet*); nếu chọn *Internet* sẽ hiển thị ô *"Tên gói Internet"*, còn lại sẽ hiển thị hai ô nhập số *"Chỉ số cũ"* và *"Chỉ số mới"*.

Các màn hình / Modal Import Excel (`VehiclesMetersModals` & `ResidenceImportModal`)
- **Tải mẫu & chọn tệp**: `ResidenceImportModal` cung cấp nút tải nhanh 3 tệp mẫu chuẩn từ `/nhan-khau/import/template`; cả hai modal import đều cho phép chọn 1 tệp `.xlsx` thông qua `Upload`.
- **Hai bước kiểm tra và nhập**: Có nút *"Kiểm tra dữ liệu trước"* (`dryRun: true`) để rà soát mà chưa ghi chính thức và nút *"Xác nhận nhập dữ liệu"* (`dryRun: false`) để thực thi import.
- **Báo cáo kết quả & bảng lỗi**: Hiển thị `Alert` báo số dòng đã nhập thành công, số dòng hợp lệ khi kiểm tra thử hoặc số lượng lỗi phát hiện; nếu có lỗi sẽ hiển thị bảng gồm **Dòng**, **Cột** và **Lỗi / Chi tiết lỗi**.

## 6. Kiểm thử import Excel, báo cáo và luồng Sprint 2

- **`test_sprint2_e2e.py`**: Chạy bài kiểm thử tích hợp end-to-end với FastAPI `TestClient` và PostgreSQL (reset migration Alembic về `base`, nâng lên `head`, nạp seed), kiểm tra phân quyền, quản lý cư dân, tạm trú/tạm vắng, thống kê dân cư và nhập Excel.
- **`test_reporting_and_excel_imports.py`**: Chạy 3 bài kiểm thử đơn vị độc lập (không cần DB) cho quy tắc lập hàng đợi nhắc nợ và mẫu email, xuất file Excel/PDF báo cáo, và bộ đọc/kiểm tra file Excel cho chỉ số công tơ, phương tiện và công nợ tồn đầu kỳ.

### Mỗi test kiểm tra tình huống nào?

Trong **`test_sprint2_e2e.py`**
- **`test_sprint2_residents_temp_stats_and_excel_import_e2e`**:
    - **Đăng nhập & phân quyền (SoD - BR06)**: Đăng nhập tài khoản quản trị, tạo tài khoản tổ trưởng (`TO_TRUONG`) và kế toán (`KE_TOAN`), xác nhận kế toán bị từ chối (`403`) khi truy cập danh sách nhân khẩu, tạm trú/tạm vắng và thống kê dân cư.
    - **Tạo căn hộ/hộ khẩu & thêm nhân khẩu (UC05, UC07)**: Tạo căn hộ và hộ khẩu có chủ hộ, thêm thành viên mới, tìm kiếm nhân khẩu theo 4 số cuối CCCD và xác nhận không cho đổi trực tiếp chủ hộ đang hiệu lực sang `DA_CHUYEN_DI` (`422`).
    - **Tạm trú & tạm vắng (UC06)**: Tạo bản ghi `TAM_VANG` cho thành viên (trạng thái chuyển sang `TAM_VANG`), tạo bản ghi `TAM_TRU` cho khách thuê dài hạn có tạo bản ghi `NHAN_KHAU`, lọc danh sách sắp hết hạn trong 7 ngày, kết thúc `TAM_VANG` (`HET_HAN`) để khôi phục `THUONG_TRU` và kiểm tra số CCCD khách trong DB được mã hóa prefix `v1:` cùng 4 số cuối.
    - **Thống kê dân cư (UC15)**: Kiểm tra tổng số cư dân đang hiệu lực, số lượng theo trạng thái `TAM_TRU` và số tạm trú đang hiệu lực.
    - **Tải mẫu & nhập Excel dân cư (UC05, UC20)**: Tải tệp mẫu `residence`, chạy `dry_run=true` (không commit, không lỗi, dự kiến tạo 3 nhân khẩu), chạy `dry_run=false` (commit tạo 1 căn hộ, 1 hộ khẩu, 3 nhân khẩu), và nhập lại đúng tệp đó để xác nhận chặn trùng CCCD mà không ghi thêm.

Trong **`test_reporting_and_excel_imports.py`**
- **`test_outbox_reminder_policy_and_email_template`**: Kiểm tra đợt thu đã khóa (`DA_KHOA`) ném `ConflictError` khi lập kế hoạch nhắc nợ; với đợt `DANG_THU` và hạn mức còn lại `1` (`299/300`), chỉ chọn người nợ đầu tiên có email vào `DANG_CHO`, đánh dấu người thiếu email là `KHONG_CO_EMAIL`, bỏ qua người nợ `0` và dừng khi hết hạn mức; đồng thời kiểm tra nội dung tiêu đề và thân email nhắc nợ.
- **`test_excel_and_pdf_exporters`**: Kiểm tra xuất file `.xlsx` và `.pdf` cho báo cáo thu phí (PDF bắt đầu bằng `%PDF-`) và xuất `.xlsx` cho danh sách dân cư.
- **`test_vehicle_meter_and_opening_debt_excel_parsers`**: Kiểm tra sinh và đọc mẫu chỉ số công tơ (3 dòng hợp lệ, 0 lỗi); kiểm tra đọc danh sách phương tiện có trùng biển số (1 dòng hợp lệ, 1 lỗi); và kiểm tra đọc công nợ tồn đầu kỳ có số tiền âm và ngày sai định dạng (1 dòng hợp lệ, 2 lỗi).

## 7. GitHub Actions và kiểm tra kiến trúc

**CI (Continuous Integration — Tích hợp liên tục)** là quy trình tự động kiểm tra, kiểm thử và đóng gói mã nguồn mỗi khi có thay đổi (như `push` hoặc tạo/cập nhật `pull_request` lên nhánh `develop` hoặc `main`) nhằm phát hiện sớm lỗi, vi phạm kiến trúc và lỗ hổng bảo mật trước khi hợp nhất hoặc triển khai. Trong dự án này, các tệp đi kèm hỗ trợ cấu hình review bắt buộc (`CODEOWNERS`), kiểm tra ranh giới kiến trúc (`check_architecture.py`, `arch_baseline.json`, `test_architecture_boundaries.py`), chạy workflow CI trên GitHub (`ci.yml`) và chạy mô phỏng tương đương ở máy cục bộ (`ci_local.sh`).

### Mỗi lần push (hoặc PR vào `develop`/`main`), GitHub tự chạy những bước kiểm tra nào?

Workflow trong `.github/workflows/ci.yml` chạy 4 job (trong đó `build-and-scan-images` phụ thuộc vào 3 job đầu qua `needs: [backend, frontend, security-precheck])`:
- **Job 1 — Backend (`backend`)**: Chạy trên Python 3.12 (`uv sync --dev`), thực hiện:
    - Kiểm tra lint với Ruff (`uv run ruff check app tests scripts`)
    - Kiểm tra kiến trúc Hexagonal & SOLID (`uv run python scripts/check_architecture.py`, dựa trên `arch_baseline.json`) — lỗi boundary/cycle làm fail, còn các cảnh báo cấu trúc là warning
    - Quét bảo mật mã nguồn tĩnh với Bandit (`uvx bandit -r app -ll -q`)
    - Chạy unit test và đo độ phủ (`uv run pytest tests/unit --cov=app/shared/domain --cov=app/modules --cov-report=term-missing`)
- **Job 2 — Frontend (`frontend`)**: Chạy trên Node 22 (`npm ci`), thực hiện:
    - Kiểm tra kiểu TypeScript (`npx tsc --noEmit`)
    - Kiểm tra ESLint (`npm run lint`)
    - Build bản production (`npm run build`)
- **Job 3 — Security Precheck (`security-precheck`)**: Chạy với `fetch-depth: 0`, thực hiện:
    - Quét lộ secret trong lịch sử commit bằng Gitleaks (`ghcr.io/gitleaks/gitleaks:v8.30.1`)
    - Quét lỗ hổng/cấu hình sai/secret trên filesystem, lockfile và Dockerfile/Compose bằng Trivy (`vuln,misconfig,secret`, mức `HIGH,CRITICAL`, `ignore-unfixed: true`, `exit-code: "1"`)
- **Job 4 — Build & Scan Images (`build-and-scan-images`)**: Chỉ chạy sau khi 3 job trên thành công, build theo ma trận cho api` (`./backend/Dockerfile`) và nginx (./infra/nginx/Dockerfile), quét CVE của image bằng Trivy (`HIGH,CRITICAL`, `ignore-unfixed: true`, `exit-code: "1"`), và nếu là sự kiện `push` vào đúng nhánh `refs/heads/main` thì đăng nhập và đẩy image lên GHCR (`ghcr.io/<owner>/bluemoon-<name>`).

### Vai trò các tệp liên quan đi kèm

- **CODEOWNERS**: Chỉ định người/nhóm review bắt buộc cho các tệp quy tắc kiến trúc, composition root (`bootstrap.py`), ESLint và `ci.yml`.
- **check_architecture.py & arch_baseline.json**: Phân tích AST của `backend/app` để bắt lỗi import sai tầng/vòng phụ thuộc giữa module và cảnh báo độ dài file, số tham số `__init__` hoặc độ phức tạp nhánh; `arch_baseline.json` khai báo các import chéo outbound đã được phép tạm thời ở mức warning.
- **test_architecture_boundaries.py**: Bộ test tự động xác minh bộ mã thật không có lỗi kiến trúc nghiêm trọng và kiểm thử các quy tắc kiểm tra kiến trúc.
- **ci_local.sh**: Script chạy tương đương các bước của CI ngay trên máy local (hỗ trợ cờ --quick để bỏ qua bước build & scan Docker image).

## 8. API

- **Thu phí & Hóa đơn**: 21 API (khoản thu, đợt thu, công nợ, phiếu thu, phương tiện, chỉ số dịch vụ, import tồn đầu kỳ)
- **Căn hộ & Hộ khẩu**: 17 API (căn hộ, hộ khẩu, nhân khẩu, import dân cư/mẫu, tạm trú/tạm vắng, thống kê dân cư)
- **Xác thực & Quản trị**: 10 API (đăng nhập/đăng xuất/đổi mật khẩu, thông tin tài khoản, quản lý user và rule PyCasbin)
- **Thống kê, Nhắc nợ & Báo cáo**: 6 API (thống kê thu phí, kích hoạt và xem lịch sử nhắc nợ, xuất báo cáo Excel/PDF)
- **Audit & Giám sát**: 1 API (tra cứu nhật ký truy cập)
- **System**: 1 API (kiểm tra sức khỏe dịch vụ `/api/v1/health`)

## 9. Tài liệu D04

### Quản lý tài liệu & quy trình xử lý yêu cầu thay đổi

- **Danh mục tài liệu (D01–D10)**: Lưu tập trung trên Google Drive chung và thư mục `/docs` (hoặc GitHub Projects, `CHANGELOG.md`, Swagger UI), có bảng kiểm soát phiên bản đầu trang và đặt tên theo mẫu `<Mã>_<Tên>_v<x.y>`.
- **Phân phối & gửi BQT**: Cập nhật tài liệu thì thông báo trên Discord và xác nhận đã đọc trong 24 giờ; tài liệu chính thức gửi BQT phải xuất PDF và gửi qua email chính thức.
- **Quy trình CR (5 bước)**: Tiếp nhận (gửi TV1) -> Phân tích ảnh hưởng (TV1 ghi D08; TV2 và TV3 đánh giá phạm vi, SP, DB, lịch trình) -> Phê duyệt (PO/BQT quyết định chấp nhận, từ chối hoặc hoãn sang Phase 2) -> Cập nhật tài liệu (TV2 cập nhật D02, đưa story <= 5 SP vào Backlog) -> Thông báo (TV1 thông báo và cập nhật D03 nếu đổi mốc M0–M4).
- **Theo dõi tiến độ & bàn giao (T14, trước 27/12/2026)**: Burndown cập nhật hằng ngày theo SP còn lại; thẻ Kanban chạy qua `To Do -> In Progress -> Code Review -> Testing -> Done` (mỗi story tối đa 5 SP); đóng dự án gồm 8 đầu việc từ rà soát D01–D10, gắn tag `v1.0.0`, diễn tập backup lần cuối, bàn giao/đào tạo, ký nghiệm thu đến lưu trữ `BlueMoon_LuuTru_2026` và xóa CCCD thật khỏi máy cá nhân.

### Giám sát (LGTM), bảo mật hạ tầng & sao lưu

- **Log & Audit**: Log JSON qua `PiiSanitizer` (che CCCD, mật khẩu, JWT) gửi `stdout -> Promtail -> Loki`; audit log nghiệp vụ lưu ở bảng `NHAT_KY_TRUY_CAP`.
- **Metrics & Cảnh báo**: Prometheus scrape `/metrics` từ FastAPI và `postgres_exporter` mỗi 15 giây; Grafana Unified Alerting gửi cảnh báo tới webhook Discord khi lỗi 5xx `> 5%` trong 5 phút, API/DB ngừng phản hồi `> 1` phút hoặc đĩa DB `> 80%`.
- **Cô lập mạng & truy cập**: Prometheus và Loki chỉ mở trong mạng nội bộ Docker; chỉ Nginx (cổng 443) mở ra ngoài; Grafana bắt buộc đăng nhập.
- **Sao lưu & diễn tập khôi phục**: Cronjob chạy `pg_dump` hằng ngày lúc 02:00, nén gzip và mã hóa GPG/age trước khi đưa ra lưu trữ ngoài máy chủ (giữ 30 bản gần nhất); tối thiểu 01 lần/tháng và bắt buộc trước Go-live, TV3 diễn tập khôi phục cả DB 19 bảng lẫn Docker Secrets (giải mã SOPS/age và kiểm tra giải mã CCCD) trên container thử nghiệm.

### Cam kết mức dịch vụ (SLA) bảo hành 03 tháng
| **Mức độ sự cố** | **Mô tả điển hình** | **Thời gian phản hồi** | **Thời gian khắc phục mục tiêu** |
|---|---|---|---|
| **P1 – Nghiêm trọng**	| Hệ thống ngừng hoạt động hoàn toàn, không thể đăng nhập hoặc lỗi sai lệch công thức tính tiền | `<= 1` giờ (giờ hành chính) | `<= 4` giờ |
| **P2 – Cao** | Lỗi chức năng phụ (xuất PDF, gửi email nhắc nợ, import Excel) nhưng thu tiền vẫn chạy bình thường | `<= 4` giờ | `<= 24 giờ |
| **P3 – Trung bình / Thấp** | Lỗi giao diện nhỏ, chính tả, đề xuất tối ưu hiển thị | `<= 1` ngày làm việc | Gom vào bản vá định kỳ hằng tuần |

## 10. Tổng kết

### Phần mình gồm những gì?
Phần 4 bao quát các thành phần liên quan đến phương tiện, chỉ số dịch vụ, nhập dữ liệu Excel, kiểm thử, quy trình CI/đặc tả API và tài liệu vận hành dự án:
- **Backend & Migration Excel**: Các script sinh mẫu di chuyển dữ liệu (`generate_migration_templates.py`), xử lý chỉ số điện/nước/Internet và công nợ tồn đầu kỳ trước Go-live.
- **API & Đặc tả OpenAPI**: Các endpoint quản lý phương tiện, chỉ số dịch vụ, import Excel (hỗ trợ chạy thử `dry_run`), cùng đặc tả `openapi.json` và script đồng bộ kiểu dữ liệu `gen_api_spec.sh`.
- **Frontend (React / Ant Design)**: Các component `VehiclesAndMetersTab`, `VehiclesSection`, `MetersSection`, `VehiclesMetersModals` và `ResidenceImportModal` phục vụ xem danh sách, tạo/ngưng gửi xe, nhập chỉ số và import/kiểm tra file `.xlsx`.
- **Kiểm thử & CI / Tài liệu vận hành**: Các bài test tích hợp (`test_sprint2_e2e.py`) và unit test (`test_reporting_and_excel_imports.py`), quy trình kiểm tra tự động qua GitHub Actions (`ci.yml`) / `ci_local.sh`, cùng tài liệu vận hành dự án D04.

### Luồng chính

1. **Chuẩn bị mẫu & kiểm tra trước khi nhập (`dry_run`)**: Người dùng tải tệp Excel mẫu chuẩn, chọn tệp `.xlsx` trên giao diện và chạy kiểm tra trước (`dry_run=true`) để rà soát lỗi từng dòng/cột trước khi ghi chính thức.
2. **Xử lý & ghi nhận nghiệp vụ**:
    - *Chỉ số dịch vụ*: Kiểm tra mã căn hộ, kỳ tháng (`YYYY-MM`), loại dịch vụ (`DIEN` / `NUOC` / `INTERNET`) và điều kiện chỉ số (`chi_so_cu >= 0`, `chi_so_moi >= chi_so_cu`), tính lượng tiêu thụ rồi tạo mới hoặc cập nhật.
    - *Công nợ tồn đầu kỳ*: Kiểm tra mã căn hộ/hộ khẩu, số tiền không âm (`> 0` để đưa vào xử lý) và ngày chốt sổ hợp lệ; khi xác nhận nhập và không có lỗi, hệ thống tìm/tạo khoản thu và đợt thu tồn đầu kỳ tương ứng để sinh công nợ.
3. **Kiểm thử & kiểm soát chất lượng**: Chạy unit test, kiểm thử tích hợp end-to-end với cơ sở dữ liệu, kiểm tra ranh giới kiến trúc/lint/bảo mật qua CI, và tuân thủ quy trình vận hành/SLA/bàn giao trong tài liệu D04.

### 3 điều học được

- **Tách bạch kiểm tra khô (`dry_run`) và ghi giao dịch thật**: Việc kiểm tra hợp lệ toàn bộ dòng dữ liệu trước khi ghi giúp báo lỗi rõ ràng theo từng dòng/cột và tránh ghi dữ liệu dở dang khi tệp đầu vào có lỗi.
- **Kiểm thử kết hợp cả unit test lẫn E2E**: Unit test kiểm tra nhanh các hàm phân tích dữ liệu, chính sách nhắc nợ và xuất báo cáo, trong khi test E2E xác minh toàn bộ luồng nghiệp vụ, phân quyền và cơ sở dữ liệu.
- **Chuẩn hóa từ đặc tả API, CI đến vận hành**: Duy trì `openapi.json` đồng bộ kiểu dữ liệu, chạy tự động các bước kiểm tra chất lượng/bảo mật trên CI và bám sát quy trình vận hành/sao lưu/SLA (như trong D04) giúp hệ thống dễ bảo trì và bàn giao.