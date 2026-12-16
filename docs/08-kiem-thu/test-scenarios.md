# Kịch bản kiểm thử xuyên phân hệ

| Mã | Mục tiêu | Tiền điều kiện | Trình tự | Điều kiện đạt |
|---|---|---|---|---|
| SC-E2E-01 | Từ lập hộ đến báo cáo thu | Có căn hộ trống, Tổ trưởng và Kế toán thử nghiệm | Lập hộ và chủ hộ → tạo khoản bắt buộc → mở đợt thu → thu một phần → xem báo cáo | Phiếu thu gắn đúng hộ. Số đã thu và số còn thiếu khớp phiếu. Tổng báo cáo tăng đúng số tiền đã nộp. |
| SC-E2E-02 | Dùng xe và chỉ số để tính phí | Có hộ hiệu lực và đơn giá tính theo xe, điện | Đăng ký xe → nhập 100 và 220 cho chỉ số điện → mở kỳ → tra cứu công nợ | Xe đang gửi và 120 đơn vị điện được tính đúng đơn giá. Nhập lại với chỉ số mới thấp hơn bị chặn. |
| SC-E2E-03 | Nhập dữ liệu bàn giao | Có DB test trống và workbook giả | Kiểm tra dân cư → xác nhận nhập → kiểm tra/nhập xe → kiểm tra/nhập nợ đầu kỳ → đối soát từng mã hộ | Dry-run giữ nguyên DB. Dữ liệu hợp lệ ghi đúng hộ/căn hộ. Dòng sai báo rõ vị trí. Nợ cộng được đúng theo bảng đối soát. |
