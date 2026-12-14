# Sơ đồ Use Case – BlueMoon-FMS

> Người thực hiện: **Linh (Người 2)** · Nguồn: Hình 2 trong `docs/D02_Dac_ta_yeu_cau_SRS.docx` (mục 3.1) + sơ đồ chi tiết phần Dân cư vẽ thêm.

## 1. Sơ đồ Use Case tổng quan (từ D02)

![Sơ đồ Use Case tổng quan](images/use-case-tong-quan.png)

**4 tác nhân:** Người dùng chung (đăng nhập, đổi mật khẩu); Quản trị viên, Tổ trưởng / Tổ phó, Kế toán (Thủ quỹ) đều **kế thừa** Người dùng chung.
**20 Use Case** chia 3 nhóm:

| Nhóm | Use Case | Tác nhân chính |
|---|---|---|
| Xác thực & quản trị | UC01 Đăng nhập · UC02 Đổi mật khẩu, đăng xuất · UC03 Quản lý tài khoản & PyCasbin · UC18 Nhật ký truy cập & Grafana | Người dùng chung, Quản trị viên |
| Quản lý cư dân | UC04 Hộ khẩu · UC05 Nhân khẩu & import Excel · UC06 Tạm trú, tạm vắng · UC07 Tra cứu & lịch sử · UC15 Thống kê dân cư · UC16 Xuất báo cáo · UC20 Chốt dữ liệu đầu kỳ | Tổ trưởng (UC16, UC20 chung với Kế toán) |
| Quản lý thu phí | UC08 Khoản thu & bảng giá · UC09 Đợt thu gộp · UC17 Tra cứu tình trạng nộp (`<<include>>` của UC09) · UC10 Nộp tiền & in phiếu · UC19 Hủy phiếu sai · UC11 Phương tiện · UC12 Chỉ số điện nước · UC13 Nhắc nợ · UC14 Thống kê khoản thu | Kế toán |

## 2. Sơ đồ Use Case chi tiết – phần Dân cư (UC04, UC05, UC07)

```mermaid
flowchart LR
    TT(["👤 Tổ trưởng"])
    KT(["👤 Kế toán"])

    subgraph HT["Phân hệ Dân cư – BlueMoon-FMS"]
        direction TB
        A1(["Thêm căn hộ"])
        A2(["Xem danh sách căn hộ"])
        H1(["Lập hộ khẩu mới kèm chủ hộ"])
        H2(["Tra cứu hộ khẩu"])
        H3(["Xem chi tiết hộ & lịch sử"])
        H4(["Đổi chủ hộ"])
        H5(["Tách hộ"])
        H6(["Ghi lịch sử biến động"])
        N1(["Thêm nhân khẩu"])
        N2(["Sửa / chuyển đi / khai tử nhân khẩu"])
        N3(["Tra cứu nhân khẩu"])
        C1(["Kiểm tra & mã hóa CCCD"])
        B1(["Kiểm tra căn hộ trống (BR01)"])
    end

    TT --- A1 & A2 & H1 & H2 & H3 & H4 & H5 & N1 & N2 & N3
    KT --- A2 & H2 & H3

    H1 -. "«include»" .-> B1
    H5 -. "«include»" .-> B1
    H1 -. "«include»" .-> C1
    N1 -. "«include»" .-> C1
    H1 -. "«include»" .-> H6
    H4 -. "«include»" .-> H6
    H5 -. "«include»" .-> H6
```

*Ghi chú:* Mermaid không có ký hiệu Use Case UML chuẩn nên dùng hình bầu dục `([ ])` cho use case, đường liền cho liên kết tác nhân, đường nét đứt cho `<<include>>`. Kế toán chỉ có quyền xem (BR06).

## 3. Mô tả ngắn các Use Case phần Dân cư

| Mã | Tên | Tác nhân | Tiền điều kiện | Kết quả |
|---|---|---|---|---|
| UC04 | Quản lý hộ khẩu | Tổ trưởng | Đã đăng nhập vai trò TO_TRUONG | Hộ được lập / sửa / đổi chủ / tách; lịch sử được ghi |
| UC05 | Quản lý nhân khẩu | Tổ trưởng | Hộ khẩu đang hiệu lực | Nhân khẩu được thêm / sửa / đổi trạng thái (không xóa – BR05) |
| UC07 | Tra cứu & lịch sử biến động | Tổ trưởng (Kế toán xem hộ khẩu) | Đã đăng nhập | Danh sách kết quả; CCCD hiển thị theo vai trò |
