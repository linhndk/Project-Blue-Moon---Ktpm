# Sơ đồ tuần tự BlueMoon-FMS

## 1. Ghi nhận nộp tiền và in phiếu thu gộp trong D02

![Hình 3 D02 – Ghi nhận nộp tiền và in phiếu thu gộp](images/sequence-thu-tien-d02.png)

Nguồn: [D02 – Đặc tả yêu cầu, mục 3.4](../D02_Dac_ta_yeu_cau_SRS.docx).

## 2. Đăng nhập (UC01)

```mermaid
sequenceDiagram
    actor U as Nhân viên
    participant UI as React
    participant A as Identity API
    participant DB as PostgreSQL
    U->>UI: Nhập email và mật khẩu
    UI->>A: POST /api/v1/auth/jwt/login
    A->>DB: Tra tài khoản và trạng thái khóa
    alt Sai thông tin hoặc tài khoản bị khóa
        A-->>UI: Trả lỗi đăng nhập
        UI-->>U: Hiện thông báo
    else Hợp lệ
        A->>DB: Tạo phiên đăng nhập
        A-->>UI: Trả JWT
        UI->>A: GET /api/v1/auth/me
        A-->>UI: Vai trò và thông tin hiển thị
    end
```

## 3. Thu tiền (UC10)

```mermaid
sequenceDiagram
    actor KT as Kế toán
    participant UI as React
    participant B as Billing API
    participant DB as PostgreSQL
    KT->>UI: Chọn hộ và số tiền cần ghi nhận
    UI->>B: POST /api/v1/phieu-thu kèm Idempotency-Key
    B->>DB: Kiểm tra khóa chống ghi trùng
    alt Yêu cầu đã được xử lý
        B-->>UI: Trả phiếu đã tạo
    else Yêu cầu mới
        B->>DB: Khóa các dòng công nợ theo thứ tự ID
        alt Kỳ bị khóa hoặc số tiền vi phạm quy tắc
            B-->>UI: Trả lỗi nghiệp vụ
        else Giao dịch hợp lệ
            B->>DB: Lưu phiếu, chi tiết, số dư và nhật ký
            DB-->>B: Commit
            B-->>UI: Trả phiếu thu
            UI-->>KT: Hiện phiếu để in
        end
    end
```

## 4. Nhập dữ liệu dân cư từ Excel (UC20)

```mermaid
sequenceDiagram
    actor TT as Tổ trưởng
    participant UI as React
    participant R as Residence API
    participant P as Bộ đọc XLSX
    participant DB as PostgreSQL
    TT->>UI: Chọn tệp XLSX
    UI->>R: POST /api/v1/nhan-khau/import?dry_run=true
    R->>P: Kiểm tra tệp và dữ liệu từng dòng
    P-->>R: Trả dòng hợp lệ và lỗi
    R-->>UI: Trả kết quả xem trước
    alt Có lỗi cần chỉnh
        UI-->>TT: Hiện dòng và diễn giải lỗi
    else Người dùng xác nhận nhập
        UI->>R: POST /api/v1/nhan-khau/import?dry_run=false
        R->>P: Đọc lại và kiểm tra tệp
        R->>DB: Ghi căn hộ, hộ khẩu và nhân khẩu nếu hợp lệ
        R-->>UI: Trả trạng thái committed và số lượng
    end
```
