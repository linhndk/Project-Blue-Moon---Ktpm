# Activity Diagram – Thu phí

Tác nhân chính là Kế toán. Sơ đồ đối chiếu UC09, UC10 và UC19 với `billing_cycles.py` và `payment_receipts.py`.

## UC09 – Tạo đợt thu

```mermaid
flowchart TD
    A([Bắt đầu]) --> B["Kế toán nhập tên, thời gian và chọn khoản thu"]
    B --> C{"Ngày và danh sách khoản thu hợp lệ?"}
    C -- Không --> X["Báo lỗi để sửa dữ liệu"]
    X --> B
    C -- Có --> D["Tạo đợt DANG_THU và lưu bảng giá áp dụng"]
    D --> E["Duyệt từng khoản trong đợt"]
    E --> F{"Khoản bắt buộc?"}
    F -- Có --> G["Tính phí và tạo công nợ cho từng hộ hiệu lực"]
    F -- Không --> H["Giữ cấu hình khoản tự nguyện trong đợt"]
    G --> I{"Còn khoản thu?"}
    H --> I
    I -- Có --> E
    I -- Không --> J["Ghi nhật ký và lưu giao dịch"]
    J --> K([Trả đợt và số công nợ đã tạo])
```

## UC10 – Thu tiền

```mermaid
flowchart TD
    A([Bắt đầu]) --> B["Chọn đợt và hộ, xem công nợ"]
    B --> C["Nhập số tiền, hình thức và phần tự nguyện"]
    C --> D{"Khóa đã có phiếu?"}
    D -- "Có, cùng hộ và đợt" --> R["Trả lại phiếu đã lưu"]
    D -- "Có, hộ hoặc đợt khác" --> X([Báo xung đột])
    D -- Không --> E{"Đợt đang thu và dữ liệu hợp lệ?"}
    E -- Không --> Y([Báo lỗi])
    E -- Có --> F["Khóa dòng công nợ, đọc số dư hiện tại"]
    F --> G{"Số tiền hợp lệ theo số dư?"}
    G -- Không --> Y
    G -- Có --> H["Phân bổ nợ cũ trước, ghi riêng tiền tự nguyện"]
    H --> I["Lưu phiếu, chi tiết, công nợ và nhật ký"]
    I --> J["Hiển thị phiếu để in"]
    R --> J
    J --> K([Kết thúc])
```

## UC19 – Hủy phiếu

```mermaid
flowchart TD
    A([Bắt đầu]) --> B["Kế toán chọn phiếu, nhập lý do hủy"]
    B --> C{"Lý do hợp lệ và phiếu còn hiệu lực?"}
    C -- Không --> X([Báo lỗi])
    C -- Có --> D["Đọc chi tiết phiếu, khóa dòng công nợ liên quan"]
    D --> E{"Có đợt khóa sổ hoặc số hoàn vượt số đã nộp?"}
    E -- Có --> X
    E -- Không --> F["Hoàn lại phân bổ bắt buộc và tính lại công nợ"]
    F --> G["Đổi trạng thái DA_HUY, lưu lý do và nhật ký"]
    G --> H([Trả kết quả hủy])
```
