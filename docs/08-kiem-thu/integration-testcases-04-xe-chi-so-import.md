# Ca kiểm thử tích hợp Phần 4

IT-N4-01 dựa trên [Sprint 2](../../backend/tests/integration/test_sprint2_e2e.py). IT-N4-02 đến 04 dựa trên [Sprint 4](../../backend/tests/integration/test_sprint4_e2e.py). Dùng PostgreSQL test riêng vì fixture khởi tạo lại schema.

| Mã | Tiền điều kiện / dữ liệu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| IT-N4-01 | Sprint 2, DB test có seed riêng | Tải mẫu dân cư, kiểm tra khô, nhập hợp lệ và thử tệp lỗi | Không ghi ở bước kiểm tra, tệp hợp lệ ghi được, dữ liệu lỗi không commit |
| IT-N4-02 | Sprint 4, hộ A-1205 và tệp xe mẫu | Đăng ký xe thủ công, import mẫu, ngưng xe đã đăng ký | 201, hai dòng được import, ngưng gửi trả 200 |
| IT-N4-03 | Sprint 4, hộ A-1205, bảng giá và kỳ 2026-11 | Tải mẫu chỉ số, nhập Excel, cập nhật thủ công, mở đợt thu và xem nợ | Nhập 3 chỉ số và tổng dư nợ theo xe và điện là 1.540.000 đồng |
| IT-N4-04 | Sprint 4, mẫu nợ đầu kỳ và hộ đã tạo | Nhập tồn đầu kỳ rồi tải tổng hợp thu phí | Có committed=true và tổng nợ 1.990.000 đồng |
