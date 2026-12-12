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
