# Đọc hiểu phần Thu phí

## 1. Domain Thu phí: tính tiền và phân bổ tiền nộp

### Ba file trong commit

- `entities.py` mô tả dữ liệu của khoản thu, bảng giá, đợt thu, công nợ hộ, chỉ số và phiếu thu. `PeriodFeeSnapshot` lưu đơn giá và bảng giá áp dụng cho đợt thu.
- `calculator.py` tính tiền theo diện tích, phương tiện hoặc chỉ số. Tiền được biểu diễn bằng số nguyên VNĐ.
- `allocator.py` phân bổ tiền nộp vào công nợ, xác định trạng thái sau khi nộp và hoàn lại phần phân bổ vào công nợ khi hủy phiếu.

### Các cách tính phí

| Cách tính | Quy tắc |
| --- | --- |
| Theo diện tích (`THEO_M2`) | Diện tích căn hộ × đơn giá mỗi m². Làm tròn đến đồng bằng `ROUND_HALF_UP`. |
| Cố định theo hộ (`CO_DINH`) | Dùng đơn giá mặc định cho mỗi hộ được tính công nợ trong đợt. Quy tắc này nằm ở lớp ứng dụng khi tạo đợt thu. |
| Theo phương tiện (`THEO_XE`) | Cộng số lượng × đơn giá của từng loại xe. Loại xe có số lượng dương phải có đơn giá. |
| Theo chỉ số (`THEO_CHI_SO`) | Lấy chỉ số mới trừ chỉ số cũ. Nếu có bảng giá bậc thang, tính riêng từng bậc rồi cộng lại. Nếu không có bậc, lấy mức sử dụng × đơn giá mặc định. Nếu có mã gói cước, lấy giá cố định của gói. |
| Tự nguyện (`TU_NGUYEN`) | Người nộp nhập số tiền đóng góp lớn hơn 0. Khoản này được ghi vào phiếu thu và không sinh công nợ hộ khi tạo đợt. |

### Ví dụ tính tay

Giả sử chỉ số nước cũ là 120 m³, chỉ số mới là 135 m³. Mức sử dụng là 15 m³. Với bậc đầu 10 m³ giá 6.000 đồng/m³ và phần vượt giá 8.000 đồng/m³, tiền phải nộp là **10 × 6.000 + 5 × 8.000 = 100.000 đồng**. Các đơn giá trong ví dụ là giả định.

### Phân bổ tiền nộp

Tiền nộp bắt buộc được phân bổ theo `dot_thu_id` tăng dần, rồi theo `cong_no_id` tăng dần trong cùng đợt. Ví dụ, nếu hai đợt còn nợ lần lượt 70.000 đồng và 100.000 đồng, khoản nộp 120.000 đồng sẽ trả đủ đợt đầu (`DA_DU`) và trả 50.000 đồng cho đợt sau (`NOP_MOT_PHAN`). Tiền đóng góp tự nguyện tạo dòng phiếu thu riêng. Đợt đã khóa sổ không cho thu thêm hoặc hủy phiếu trực tiếp nếu thao tác liên quan tới công nợ của đợt đó.

## 2. Use case khoản thu và đợt thu

- `fee_catalog.py` quản lý danh mục khoản thu và bảng giá. Khi tạo khoản thu, dịch vụ kiểm tra loại khoản thu, cách tính, loại dịch vụ và các bậc giá trước khi lưu. Khi cập nhật, dịch vụ có thể đổi đơn giá, thay bảng giá hoặc chuyển khoản thu sang trạng thái ngưng dùng.
- `billing_cycles.py` tạo đợt thu, lưu đơn giá và bảng giá áp dụng cho đợt, sinh công nợ hộ và xử lý khóa sổ.
- `ports.py` khai báo giao diện mà các use case dùng để đọc và lưu dữ liệu, chẳng hạn như kho khoản thu, đợt thu, công nợ, thông tin hộ, phương tiện và chỉ số.

### Tạo đợt thu thì hệ thống sinh công nợ cho hộ nào?

Hệ thống lấy các hộ khẩu có trạng thái `HIEU_LUC` và có căn hộ tương ứng. Với mỗi khoản thu **bắt buộc** đã chọn, hệ thống tạo một dòng công nợ cho mỗi hộ trong danh sách này. Khoản thu **tự nguyện** vẫn được ghi vào đợt thu và không sinh công nợ. Mỗi dòng có số đã nộp ban đầu bằng 0. Nếu số phải nộp lớn hơn 0, trạng thái là `CHUA_NOP`. Nếu số phải nộp bằng 0, trạng thái là `DA_DU`.

Ví dụ, đợt thu chọn hai khoản bắt buộc và một khoản tự nguyện, có ba hộ đủ điều kiện. Hệ thống tạo **6 dòng công nợ** từ hai khoản bắt buộc.

### Khóa sổ nghĩa là gì?

Khóa sổ chuyển trạng thái đợt thu từ `DANG_THU` sang `DA_KHOA` và ghi lại thao tác trong nhật ký. Đợt đã khóa vẫn xem được chi tiết. Công nợ của đợt đã khóa không được thu thêm, và hệ thống chặn hủy trực tiếp phiếu thu nếu phải hoàn lại tiền đã phân bổ vào công nợ thuộc đợt đó. Nếu khóa lại một đợt đã khóa, dịch vụ trả về lỗi xung đột.

## 3. Use case thu tiền và hủy phiếu

- `payment_receipts.py` xử lý tra cứu công nợ, lập phiếu thu và hủy phiếu. Khi lập phiếu, dịch vụ lưu phiếu và các dòng phân bổ, cập nhật công nợ rồi ghi nhật ký trong cùng một giao dịch. Khi hủy, dịch vụ trừ số tiền đã phân bổ khỏi số đã nộp trên từng dòng công nợ, tính lại trạng thái và đánh dấu phiếu `DA_HUY`. Dòng đóng góp tự nguyện không có công nợ để cập nhật.
- `use_cases.py` cung cấp đầu mối cho các tuyến API. Các phương thức lập và hủy phiếu chuyển tiếp sang `PaymentReceiptService`.

### Vì sao khóa dòng bằng FOR UPDATE?

Hai giao dịch thu tiền có thể cùng đọc một số dư cũ và cùng phân bổ vào một dòng công nợ. Trước khi tính số tiền phân bổ, dịch vụ khóa các dòng công nợ của hộ bằng `FOR UPDATE`. Giao dịch khác muốn khóa những dòng đó phải chờ giao dịch trước kết thúc. Khi hủy phiếu, hệ thống cũng khóa những dòng công nợ có liên quan trước khi cập nhật.

Ví dụ, hộ còn nợ 100.000 đồng và hai quầy cùng ghi nhận hai khoản nộp 70.000 đồng vào cùng công nợ. Giao dịch thứ nhất ghi nhận 70.000 đồng, còn nợ 30.000 đồng. Giao dịch thứ hai chờ lấy khóa, đọc số dư mới và bị từ chối vì 70.000 đồng vượt số còn nợ.

### Vì sao dùng Idempotency-Key?

Ứng dụng gửi lại cùng một khóa khi thử lại một lần nộp tiền. Nếu dịch vụ tìm thấy phiếu đã lưu với khóa đó cho cùng hộ và đợt thu, nó trả lại phiếu cũ và giữ nguyên công nợ. Nếu khóa đã gắn với hộ hoặc đợt khác, dịch vụ báo lỗi xung đột.

Ví dụ, kế toán gửi yêu cầu thu 70.000 đồng nhưng mất kết nối sau khi máy chủ đã lưu phiếu. Khi gửi lại yêu cầu với cùng `Idempotency-Key`, kế toán nhận đúng phiếu ban đầu và số tiền chỉ được ghi nhận một lần.

## 4. ORM và repository Thu phí

- `models.py` ánh xạ các bảng Thu phí sang model SQLAlchemy và khai báo khóa ngoại, khóa chính, ràng buộc duy nhất.
- `fee_period_repos.py` đọc và lưu danh mục khoản thu, bảng giá, đợt thu và bảng giá áp dụng cho từng khoản trong đợt.
- `debt_receipt_repos.py` đọc và cập nhật công nợ, phiếu thu và các dòng chi tiết. Repository công nợ có truy vấn khóa dòng phục vụ thu tiền và hủy phiếu.
- `mappers.py` chuyển dữ liệu từ các model ORM sang đối tượng nghiệp vụ như `FeeType`, `HouseholdDebt` và `Receipt`.

### Quan hệ giữa khoản thu, đợt thu, công nợ và phiếu thu

| Bảng | Quan hệ |
| --- | --- |
| `KHOAN_THU` | Định nghĩa khoản phí. Một khoản có thể được chọn ở nhiều đợt, và một đợt có thể chọn nhiều khoản. Bảng nối `DOT_THU_KHOAN_THU` dùng cặp `(dot_thu_id, khoan_thu_id)` làm khóa chính và lưu đơn giá cùng bảng giá tại thời điểm lập đợt. |
| `DOT_THU` | Đại diện một đợt thu. Một đợt có thể có nhiều dòng công nợ và nhiều phiếu thu. Hai bảng này đều có khóa ngoại `dot_thu_id`. |
| `CONG_NO_HO_KHAU` | Ghi số phải nộp, số đã nộp và trạng thái. Mỗi dòng thuộc một đợt, một hộ khẩu và một khoản thu. Ràng buộc duy nhất trên `(dot_thu_id, ho_khau_id, khoan_thu_id)` ngăn tạo trùng công nợ cho cùng tổ hợp. |
| `PHIEU_THU` | Ghi nhận một lần nộp của một hộ trong một đợt. Một phiếu có thể có nhiều dòng trong `CHI_TIET_PHIEU_THU`. Mỗi dòng trỏ đến khoản thu và, nếu trả công nợ, trỏ thêm đến dòng công nợ qua `cong_no_id`. Một công nợ có thể được thanh toán qua nhiều phiếu. Dòng tự nguyện để trống `cong_no_id`. |

Ví dụ, đợt tháng 12 chọn khoản phí quản lý và phát sinh công nợ 300.000 đồng cho một hộ. Khi hộ nộp 100.000 đồng, hệ thống tạo một phiếu và một dòng chi tiết trỏ đến công nợ đó. Công nợ ghi đã nộp 100.000 đồng, còn 200.000 đồng. Nếu hộ nộp phần còn lại ở lần sau, một phiếu mới sẽ có dòng chi tiết trỏ đến cùng công nợ.

## 5. API khoản thu, đợt thu, công nợ và phiếu thu

`router.py` gắn các tuyến Thu phí dưới tiền tố `/api/v1`. `fees_periods_router.py` xử lý khoản thu và đợt thu. `debts_receipts_router.py` xử lý công nợ và phiếu thu. `schemas.py` định nghĩa dữ liệu đầu vào, dữ liệu trả về và cách khởi tạo các use case.

Tất cả API trong bảng yêu cầu đăng nhập và gọi `require_permission` để kiểm tra quyền qua PyCasbin theo phương thức HTTP và đường dẫn. Cột quyền ghi vai trò được cấp theo chính sách mặc định trong `backend/app/seed.py`.

| Phương thức | Đường dẫn | Chức năng | Quyền mặc định |
| --- | --- | --- | --- |
| GET | `/api/v1/khoan-thu` | Liệt kê khoản thu và bảng giá. Có thể lọc theo `is_active`. | `KE_TOAN` |
| POST | `/api/v1/khoan-thu` | Tạo khoản thu bắt buộc hoặc tự nguyện, kèm cấu hình bảng giá nếu có. | `KE_TOAN` |
| PATCH | `/api/v1/khoan-thu/{khoan_thu_id}` | Cập nhật thông tin, đơn giá, bảng giá hoặc trạng thái sử dụng. | `KE_TOAN` |
| GET | `/api/v1/dot-thu` | Liệt kê các đợt thu. | `KE_TOAN` |
| POST | `/api/v1/dot-thu` | Tạo đợt thu, lưu đơn giá áp dụng và sinh công nợ cho các khoản bắt buộc. | `KE_TOAN` |
| GET | `/api/v1/dot-thu/{dot_thu_id}` | Xem chi tiết đợt, bảng giá đã lưu và công nợ từng hộ. | `KE_TOAN` |
| POST | `/api/v1/dot-thu/{dot_thu_id}/khoa` | Khóa sổ đợt thu. | `KE_TOAN` |
| GET | `/api/v1/cong-no/ho-khau/{ho_khau_id}` | Tra cứu công nợ hiện tại, nợ cũ và khoản tự nguyện. Có thể chọn đợt qua `dot_thu_id`. | `KE_TOAN` |
| GET | `/api/v1/phieu-thu` | Liệt kê và phân trang phiếu thu. Có thể lọc theo hộ, đợt và trạng thái. | `KE_TOAN` |
| POST | `/api/v1/phieu-thu` | Lập phiếu thu đủ hoặc một phần và ghi nhận khoản tự nguyện. Hỗ trợ `Idempotency-Key`. | `KE_TOAN` |
| GET | `/api/v1/phieu-thu/{phieu_thu_id}` | Xem thông tin phiếu và các dòng phân bổ để hiển thị hoặc in. | `KE_TOAN` |
| POST | `/api/v1/phieu-thu/{phieu_thu_id}/huy` | Hủy phiếu kèm lý do và cập nhật lại công nợ đã được phân bổ. | `KE_TOAN` |

## 6. Giao diện Thu phí và danh mục khoản thu

Trang Thu phí trong `BillingPage.tsx` có bốn tab:

| Tab | Chức năng |
| --- | --- |
| Khoản thu & Bảng giá | Xem danh mục, tạo khoản thu, sửa giá và bật hoặc ngưng sử dụng. Đây là tab mở mặc định. |
| Đợt thu & Công nợ | Xem hoặc tạo đợt thu, xem công nợ từng hộ và khóa sổ. Có thể chuyển sang tab thu tiền với hộ và đợt đã chọn. |
| Thu tiền & Phiếu thu | Ghi nhận tiền nộp, tra cứu phiếu và mở bản in phiếu thu. |
| Phương tiện & Chỉ số | Quản lý phương tiện và chỉ số dịch vụ dùng để tính phí. |

### Tab Khoản thu & Bảng giá dùng để làm gì?

`FeesCatalogTab.tsx` hiển thị tên, loại, cách tính, đơn giá mặc định, số mức giá và trạng thái sử dụng của từng khoản. Nút **Tạo khoản thu mới** mở biểu mẫu chọn loại bắt buộc hoặc tự nguyện, cách tính và cấu hình giá. Nút **Sửa giá** mở khoản thu đã chọn để cập nhật tên, đơn giá, đơn vị và bảng giá. Công tắc **Sử dụng** bật hoặc ngưng khoản thu.

`billingTypes.ts` định nghĩa cấu trúc dữ liệu, gồm `KhoanThuItem` và `PriceTier`. `useBillingData.ts` dùng React Query để tải danh mục bằng `GET /khoan-thu`, tạo bằng `POST /khoan-thu` và chỉnh sửa hoặc đổi trạng thái bằng `PATCH /khoan-thu/{id}`. Sau khi ghi thành công, hook yêu cầu tải lại danh mục.

## 7. Tab đợt thu, thu tiền và in phiếu

- `BillingCyclesTab.tsx` hiển thị các đợt thu, chi tiết công nợ và thao tác tạo đợt, khóa sổ. Từ chi tiết đợt, kế toán có thể chuyển sang màn hình thu tiền cho hộ đã chọn.
- `ReceiptsPaymentTab.tsx` tra cứu công nợ theo hộ và đợt, ghi nhận tiền nộp, liệt kê phiếu và cho phép xem hoặc hủy phiếu.
- `PrintableReceiptModal.tsx` hiển thị thông tin hộ, đợt thu, hình thức nộp, các dòng phân bổ và tổng tiền. Nút **In phiếu thu** mở hộp thoại in của trình duyệt.

### Các bước kế toán thu tiền cho một hộ

1. Vào tab **Thu tiền & Phiếu thu**. Chọn đợt thu đang mở và tìm căn hộ hoặc mã hộ khẩu.
2. Kiểm tra tổng công nợ còn lại và bảng chi tiết, gồm nợ cũ, số phải nộp và số đã nộp.
3. Nhập số tiền thực nhận cho phần bắt buộc. Nếu hộ trả hết, bấm **Thu đủ** để điền tổng công nợ còn lại. Chọn **Tiền mặt** hoặc **Chuyển khoản** và nhập riêng khoản đóng góp tự nguyện nếu có.
4. Bấm **Thu tiền & Lập phiếu**. Khi lưu thành công, hệ thống mở chi tiết phiếu và tải lại dữ liệu công nợ.
5. Kiểm tra số tiền và các dòng phân bổ, rồi bấm **In phiếu thu** nếu cần giao bản in cho hộ.

## 8. Kiểm thử Thu phí và luồng Sprint 3

Ba file có **5 test đơn vị** và **1 test tích hợp**. Bảng dưới đây mô tả những gì từng test kiểm tra.

| File | Test | Tình huống kiểm tra |
| --- | --- | --- |
| `tests/unit/test_billing_domain.py` | `test_calculate_by_area_and_vehicles` | Tính phí theo diện tích căn hộ và cộng phí của hai loại phương tiện theo số lượng và đơn giá. |
| `tests/unit/test_billing_domain.py` | `test_calculate_by_meter_tiered_and_internet_package` | Tính tiền điện theo ba bậc giá và lấy giá cố định của gói Internet theo mã gói. |
| `tests/unit/test_billing_domain.py` | `test_allocate_partial_old_debt_plus_voluntary_and_reverse` | Ưu tiên trả đủ nợ cũ, dùng tiền còn lại trả một phần nợ mới và ghi khoản tự nguyện riêng. Khi hủy phiếu, hoàn lại phần phân bổ vào công nợ và cập nhật trạng thái của từng dòng. |
| `tests/unit/test_billing_domain.py` | `test_overpayment_and_locked_period_rejected` | Từ chối thu vào đợt đã khóa và từ chối số tiền vượt công nợ còn lại. |
| `tests/unit/test_billing_use_cases_validation.py` | `test_fee_config_and_tier_validation` | Chấp nhận cấu hình và bậc giá hợp lệ. Từ chối khoản tự nguyện dùng cách tính cố định, khoản theo chỉ số thiếu loại dịch vụ và bậc giá có cận trên nhỏ hơn cận dưới. |
| `tests/integration/test_sprint3_e2e.py` | `test_sprint3_billing_periods_snapshot_partial_idempotency_and_cancel_e2e` | Qua API, kiểm tra quyền của tổ trưởng, cấu hình khoản thu, tạo đợt và sinh công nợ. Đổi giá áp dụng cho đợt mới, còn công nợ đợt cũ giữ nguyên. Sau đó thu một phần kèm khoản tự nguyện, gửi lại cùng khóa để xác nhận phiếu không trùng, xem chi tiết in, hủy phiếu để hoàn lại công nợ và xác nhận đợt đã khóa từ chối phiếu mới. |

## 9. Kiểm thử chung về sức khỏe API, tiền tệ, bảo mật và cài đặt

| File | Nội dung kiểm tra |
| --- | --- |
| `test_health_api.py` | Kiểm tra API sức khỏe trả HTTP 200, trạng thái `ok` và mã yêu cầu `X-Request-ID`. Endpoint `/metrics` phải trả bộ đếm yêu cầu HTTP. |
| `test_money_and_pii.py` | Kiểm tra cộng, trừ và làm tròn tiền theo đồng Việt Nam, đồng thời từ chối số tiền âm. File còn kiểm tra che số CCCD, lọc CCCD và JWT khỏi log, mã hóa và giải mã CCCD, cũng như kết quả HMAC nhất quán. |
| `test_security_hardening.py` | Kiểm tra cách lấy IP khách, xác thực tệp XLSX và từ chối công thức hoặc khai báo XML không hợp lệ lúc nhập. File còn kiểm tra dữ liệu xuất Excel được ghi dưới dạng văn bản an toàn, PDF tạo được với ký tự đặc biệt và lỗi xác thực đầu vào không trả lại dữ liệu người dùng đã gửi. |
| `test_system_settings.py` | Kiểm tra khởi tạo, đọc, cập nhật và xác thực cấu hình hệ thống, đồng thời yêu cầu mật khẩu quản trị ban đầu trong môi trường production. File cũng kiểm tra cấu hình nội dung email nhắc nợ và tùy chọn bật, tắt hoặc đổi dữ liệu mẫu trong biểu mẫu Excel. |

## 10. Tài liệu D03 Quy trình & Kế hoạch

D03 mô tả kế hoạch 14 tuần của dự án BlueMoon, từ 21/09/2026 đến 27/12/2026. Nhóm chọn **Agile Scrum**. Đại diện Ban quản trị làm Product Owner, dự án có năm thành viên và một thành viên kiêm quản lý dự án và Scrum Master. Công việc được theo dõi trên GitHub Projects. Nhóm lập kế hoạch đầu sprint, trình bày kết quả và họp cải tiến cuối sprint.

### Các sprint

| Giai đoạn | Nội dung chính |
| --- | --- |
| Sprint 0, 4 tuần | Khởi động, thống nhất phạm vi và chuẩn bị SRS cùng Product Backlog ban đầu. |
| Sprint 1, 2 tuần | Xác thực, phân quyền, hộ khẩu và giám sát nền. |
| Sprint 2, 2 tuần | Nhân khẩu, tạm trú/vắng, nhập Excel và chuẩn bị mẫu dữ liệu đầu kỳ. |
| Sprint 3, 2 tuần | Khoản thu, bảng giá, đợt thu gộp, nộp nhiều lần, xử lý nợ cũ, hủy phiếu và in phiếu thu. Đây là giai đoạn có phần Thu phí của Người 3. |
| Sprint 4, 2 tuần | Gửi xe, điện nước, nhắc nợ, báo cáo Excel/PDF và hoàn thiện dashboard Grafana. |

Hai tuần cuối dành cho kiểm thử chấp nhận, chuyển đổi dữ liệu đầu kỳ và bàn giao.

### Các mốc chính theo kế hoạch

| Mốc | Ngày | Kết quả dự kiến |
| --- | --- | --- |
| M0 | 27/09/2026 | Duyệt Project Charter, chốt thành viên và đầu mối hạ tầng. |
| M1 | 11/10/2026 | Duyệt SRS v1.0 và Product Backlog ưu tiên. |
| M2 | 15/11/2026 | Nghiệm thu Sprint 2 với phân hệ dân cư và mẫu Excel làm sạch dữ liệu. |
| M3 | 13/12/2026 | Hoàn thành tính năng bản v0.4 và đóng băng tính năng để chuyển sang UAT và chuyển đổi dữ liệu. |
| M4 | 27/12/2026 | Bàn giao bản v1.0.0, đào tạo người dùng, ký nghiệm thu và bắt đầu bảo hành ba tháng. |

## 11. Tổng kết đọc hiểu phần Thu phí

### Phần phụ trách gồm những gì?

Phần Thu phí gồm danh mục khoản thu và bảng giá, đợt thu, công nợ hộ khẩu, lập và hủy phiếu thu. Ở backend, lớp domain tính tiền và phân bổ tiền nộp. Lớp ứng dụng điều phối nghiệp vụ, repository lưu dữ liệu và API cung cấp các thao tác cho giao diện. Ở frontend, kế toán cấu hình khoản thu, theo dõi công nợ và lập, tra cứu hoặc in phiếu. Các test đơn vị kiểm tra công thức và quy tắc phân bổ. Test tích hợp Sprint 3 kiểm tra luồng qua API.

### Luồng nghiệp vụ chính

1. Kế toán cấu hình khoản thu, cách tính và bảng giá, sau đó chọn những khoản áp dụng khi mở đợt thu.
2. Hệ thống lưu đơn giá của đợt. Với mỗi khoản bắt buộc, hệ thống tính số phải nộp và tạo công nợ cho các hộ đủ điều kiện. Khoản tự nguyện được ghi nhận lúc thu tiền, không tạo công nợ.
3. Kế toán chọn đợt và hộ, xem nợ cũ cùng nợ hiện tại, rồi nhập số tiền thực nhận. Hệ thống phân bổ tiền bắt buộc vào nợ cũ trước, ghi riêng phần tự nguyện và lập phiếu để xem hoặc in.
4. Khi cần hủy phiếu, kế toán nhập lý do. Hệ thống giữ lại phiếu với trạng thái `DA_HUY`, hoàn lại phần phân bổ vào công nợ và tính lại số còn phải nộp. Công nợ thuộc đợt đã khóa sổ không được thu thêm hoặc điều chỉnh bằng cách hủy phiếu trực tiếp.

### Ba điều học được

1. **Lưu đơn giá theo đợt để giữ đúng lịch sử.** Sửa bảng giá trong danh mục ảnh hưởng đến đợt lập sau, còn đợt cũ giữ đơn giá và công nợ đã ghi nhận.
2. **Một lần nộp có thể thanh toán nhiều dòng công nợ.** Chi tiết phiếu cho biết từng khoản tiền được phân bổ vào dòng nào. Dữ liệu này cũng cho phép hoàn lại đúng số tiền khi hủy phiếu.
3. **Khóa dòng và khóa chống ghi trùng giải quyết hai tình huống khác nhau.** `FOR UPDATE` buộc các giao dịch cùng chạm vào một dòng công nợ phải cập nhật lần lượt. `Idempotency-Key` giúp trả lại phiếu đã lưu khi yêu cầu thu tiền được gửi lại.

## Tiến độ mục C

Phần Sprint 1–2 đã được đối chiếu với Product Backlog. Nghiệp vụ Thu phí của Người 3 thuộc Sprint 3. Các đầu mục được liên kết tại [chỉ mục mục C](../03-thu-phi-checklist.md). Báo cáo kiểm thử tách số ca đã thiết kế, kết quả chạy tự động và phần cần đối chiếu trên môi trường chạy chung.
