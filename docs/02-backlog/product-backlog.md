# Product Backlog – BlueMoon-FMS

> Người lập: **Linh (Người 2)** · Nguồn: 20 Use Case trong `docs/D02_Dac_ta_yeu_cau_SRS.docx` (mục 3.2) và kế hoạch sprint trong D03.
> Story Point theo dãy Fibonacci (1, 2, 3, 5, 8). Theo quy ước D01/D03, task lớn hơn 5 SP phải tách nhỏ khi đưa vào Sprint Backlog.
> Cột "Người phụ trách" theo bảng phân công 5 người của nhóm.

| Mã PBI | Use Case | Tên | Mô tả ngắn | Người dùng | Ưu tiên | SP | Sprint | Người phụ trách |
|---|---|---|---|---|---|---|---|---|
| PBI-01 | UC01 | Đăng nhập | Đăng nhập bằng email + mật khẩu, nhận JWT; khóa 15 phút nếu sai ≥ 5 lần | Mọi người dùng | Cao | 5 | 1 | Người 1 |
| PBI-02 | UC02 | Đổi mật khẩu, đăng xuất | Đổi mật khẩu đủ mạnh; đăng xuất thu hồi phiên ngay; hết phiên sau 30 phút | Mọi người dùng | TB | 3 | 1 | Người 1 |
| PBI-03 | UC03 | Quản lý tài khoản & phân quyền | Tạo, sửa, khóa tài khoản; gán vai trò qua PyCasbin | ADMIN | Cao | 5 | 1 | Người 1 |
| PBI-04 | UC04 | Quản lý hộ khẩu | Thêm căn hộ; lập hộ mới (mã HK-<căn hộ>) kèm chủ hộ; sửa; đổi chủ hộ; tách hộ; lưu lịch sử | TO_TRUONG | Cao | 8 | 1 | **Người 2** |
| PBI-05 | UC05 | Quản lý nhân khẩu | Thêm, sửa, chuyển đi, khai tử (đổi trạng thái, không xóa); CCCD mã hóa | TO_TRUONG | Cao | 5 | 2 | **Người 2** (import Excel: Người 4) |
| PBI-06 | UC06 | Tạm trú, tạm vắng | Đăng ký, gia hạn, kết thúc tạm trú (gồm người thuê) / tạm vắng | TO_TRUONG | TB | 5 | 2 | Người 5 |
| PBI-07 | UC07 | Tra cứu & lịch sử biến động | Tìm theo căn hộ, mã hộ, tên, 4 số cuối CCCD; xem lịch sử hộ | TO_TRUONG | TB | 3 | 2 | **Người 2** |
| PBI-08 | UC08 | Quản lý khoản thu & bảng giá | Thêm, sửa, ẩn khoản thu; đơn giá cố định hoặc bậc thang / loại xe | KE_TOAN | Cao | 5 | 3 | Người 3 |
| PBI-09 | UC09 | Tạo & quản lý đợt thu gộp | Mở đợt gộp nhiều khoản, snapshot đơn giá, sinh công nợ, khóa sổ | KE_TOAN | Cao | 8 | 3 | Người 3 |
| PBI-10 | UC10 | Ghi nhận nộp tiền & in phiếu | Thu đủ / một phần, nợ cũ tích lũy, in phiếu gộp, chống bấm trùng | KE_TOAN | Cao | 8 | 3 | Người 3 |
| PBI-11 | UC11 | Phương tiện & gửi xe | Đăng ký, hủy xe theo hộ; import danh sách từ BQL | KE_TOAN | TB | 3 | 4 | Người 4 |
| PBI-12 | UC12 | Nhập chỉ số điện, nước, Internet | Nhập tay hoặc import Excel; chỉ số mới ≥ chỉ số cũ | KE_TOAN | TB | 5 | 4 | Người 4 |
| PBI-13 | UC13 | Gửi nhắc nợ tự động | Email hàng loạt qua Outbox, giới hạn tốc độ, lưu lịch sử | KE_TOAN | TB | 5 | 4 | Người 5 |
| PBI-14 | UC14 | Thống kê khoản thu | Phải thu / đã thu / còn nợ theo đợt và khoản; biểu đồ tiến độ | KE_TOAN | Cao | 3 | 4 | Người 5 |
| PBI-15 | UC15 | Thống kê dân cư | Theo độ tuổi, giới tính, trạng thái cư trú | TO_TRUONG | TB | 3 | 2 | Người 5 |
| PBI-16 | UC16 | Xuất báo cáo | Xuất báo cáo dân cư / thu phí ra Excel và PDF | TO_TRUONG, KE_TOAN | Thấp | 3 | 4 | Người 5 |
| PBI-17 | UC17 | Tra cứu tình trạng nộp | Danh sách hộ đã nộp / nộp một phần / chưa nộp trong đợt | KE_TOAN | Cao | 2 | 3 | Người 3 |
| PBI-18 | UC18 | Nhật ký truy cập & giám sát | Tra cứu NHAT_KY_TRUY_CAP; mở Grafana | ADMIN | TB | 3 | 1 | Người 1 |
| PBI-19 | UC19 | Hủy / điều chỉnh phiếu thu sai | Chuyển phiếu sang DA_HUY kèm lý do, hoàn nợ, ghi audit | KE_TOAN | Cao | 3 | 3 | Người 3 |
| PBI-20 | UC20 | Chốt dữ liệu & công nợ đầu kỳ | Import, kiểm tra dữ liệu dân cư và nợ tồn đầu kỳ trước khi chạy thật | TO_TRUONG, KE_TOAN | Cao | 5 | 2 | Người 4 |

**Tổng:** 20 PBI · 90 Story Point · 4 sprint (theo D03: Sprint 1 xác thực + hộ khẩu; Sprint 2 nhân khẩu, tạm trú, import; Sprint 3 thu phí; Sprint 4 xe, chỉ số, nhắc nợ, báo cáo).

**Ghi chú:** PBI-04 (8 SP) được tách nhỏ trong Sprint Backlog thành: thêm căn hộ (2) · lập hộ kèm chủ hộ (3) · đổi chủ hộ và tách hộ (3).
