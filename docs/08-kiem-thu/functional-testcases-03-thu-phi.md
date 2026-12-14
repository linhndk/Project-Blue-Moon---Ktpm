# Functional test cases – Thu phí

10 ca nghiệp vụ được ánh xạ vào 5 hàm pytest. Các định danh dưới đây dùng để đối chiếu trong báo cáo.

| Mã | Chức năng | Dữ liệu vào | Kết quả mong đợi | Hàm test |
| --- | --- | --- | --- | --- |
| FT-TP-01 | Tính phí diện tích | 75,50 m² × 8.000 đồng | 604.000 đồng | `test_calculate_by_area_and_vehicles` |
| FT-TP-02 | Tính phí xe | 2 xe máy × 70.000 đồng và 1 ô tô × 1.200.000 đồng | 1.340.000 đồng | `test_calculate_by_area_and_vehicles` |
| FT-TP-03 | Tính điện theo bậc | 120 kWh, 50 × 1.800 + 50 × 2.000 + 20 × 2.500 | 240.000 đồng | `test_calculate_by_meter_tiered_and_internet_package` |
| FT-TP-04 | Tính gói Internet | Gói GOI_100M | 220.000 đồng | `test_calculate_by_meter_tiered_and_internet_package` |
| FT-TP-05 | Trả nợ cũ trước | Hai món nợ, nộp bắt buộc 450.000 đồng | 300.000 đồng vào nợ cũ, 150.000 đồng vào nợ mới | `test_allocate_partial_old_debt_plus_voluntary_and_reverse` |
| FT-TP-06 | Ghi tự nguyện | Thêm 100.000 đồng tự nguyện vào lần thu | Dòng phân bổ riêng có cong_no_id rỗng | `test_allocate_partial_old_debt_plus_voluntary_and_reverse` |
| FT-TP-07 | Hoàn nợ khi hủy | Hủy phân bổ của FT-TP-05 và FT-TP-06 | Hoàn hai dòng nợ, bỏ qua dòng tự nguyện khi tính lại nợ | `test_allocate_partial_old_debt_plus_voluntary_and_reverse` |
| FT-TP-08 | Chặn thu đợt khóa | Nợ thuộc đợt đã khóa, nộp 50.000 đồng | Báo ConflictError | `test_overpayment_and_locked_period_rejected` |
| FT-TP-09 | Chặn nộp quá dư nợ | Nợ 100.000 đồng, nộp 150.000 đồng | Báo ValidationError | `test_overpayment_and_locked_period_rejected` |
| FT-TP-10 | Kiểm tra loại khoản và bảng giá | Sai cách tính tự nguyện, thiếu loại dịch vụ hoặc cận trên nhỏ hơn cận dưới | Báo ValidationError cho từng dữ liệu sai | `test_fee_config_and_tier_validation` |
