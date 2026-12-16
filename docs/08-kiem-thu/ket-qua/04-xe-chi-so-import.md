# Kết quả kiểm thử Phần 4

Ngày chạy **16/12/2026**. Windows, Python 3.14.3, pytest 9.2.0, PostgreSQL 16.16 và Chrome.

- **Repo nhóm:** 12 unit test thuộc kiến trúc, tính phí và dân cư đạt. Frontend build thành công. Lệnh chạy toàn bộ phạm vi dừng khi nạp test do thiếu triển khai trong `billing/adapters/outbound/excel_adapter.py`; Sprint 2 và Sprint 4 chưa thực thi trên backend repo nhóm.
- **Repo code mẫu `958ef52`:** 35 bài pytest đạt, gồm 31 unit test sẵn có, 2 test parser bổ sung chạy cục bộ và 2 bài E2E Sprint 2/4. Các ca giao diện dưới đây chạy với frontend repo nhóm và backend repo mẫu đã kết nối PostgreSQL riêng.
- Các dòng “Chưa chạy” là ca chưa được xác nhận đầy đủ. Kết quả repo mẫu được ghi theo môi trường trên.

| Nhóm | Tổng | Đạt | Không đạt | Chưa chạy |
|---|---:|---:|---:|---:|
| Chức năng | 11 | 6 | 0 | 5 |
| Giao diện | 25 | 5 | 0 | 20 |
| Tích hợp | 4 | 4 | 0 | 0 |
| **Tổng** | **40** | **15** | **0** | **25** |

## Chức năng

| Mã | Kết quả | Kiểm chứng |
|---|---|---|
| FT-N4-01 | Đạt | Kiểm tra workbook có biển trống bằng parser xe. |
| FT-N4-02 | Đạt | Unit test tính theo diện tích và loại xe trên repo nhóm. |
| FT-N4-03 | Chưa chạy | — |
| FT-N4-04 | Chưa chạy | — |
| FT-N4-05 | Đạt | Kiểm tra workbook có chỉ số cũ 200, mới 100. |
| FT-N4-06 | Chưa chạy | — |
| FT-N4-07 | Đạt | `test_excel_migration_templates_and_parser` trên repo nhóm. |
| FT-N4-08 | Đạt | Parser nợ đọc đúng ngày và số tiền hợp lệ trong đợt kiểm tra dữ liệu mẫu. |
| FT-N4-09 | Đạt | `test_read_validated_xlsx_rejects_bad_extensions_magic_and_size`. |
| FT-N4-10 | Chưa chạy | — |
| FT-N4-11 | Chưa chạy | — |

## Giao diện

| Mã | Kết quả | Kiểm chứng |
|---|---|---|
| UI-N4-01 | Đạt | Đã mở bảng xe, thấy căn hộ và các cột biển số/trạng thái. |
| UI-N4-02 | Chưa chạy | — |
| UI-N4-03 | Chưa chạy | — |
| UI-N4-04 | Chưa chạy | — |
| UI-N4-05 | Chưa chạy | — |
| UI-N4-06 | Đạt | Đã mở hộp thoại đăng ký xe. |
| UI-N4-07 | Chưa chạy | — |
| UI-N4-08 | Chưa chạy | — |
| UI-N4-09 | Chưa chạy | — |
| UI-N4-10 | Chưa chạy | — |
| UI-N4-11 | Chưa chạy | — |
| UI-N4-12 | Chưa chạy | — |
| UI-N4-13 | Chưa chạy | — |
| UI-N4-14 | Chưa chạy | — |
| UI-N4-15 | Chưa chạy | — |
| UI-N4-16 | Đạt | Đã mở hộp thoại nhập/cập nhật chỉ số. |
| UI-N4-17 | Chưa chạy | — |
| UI-N4-18 | Chưa chạy | — |
| UI-N4-19 | Chưa chạy | — |
| UI-N4-20 | Chưa chạy | — |
| UI-N4-21 | Đạt | Đã mở hộp thoại nhập dữ liệu dân cư. |
| UI-N4-22 | Đạt | Tải XLSX thành công, mở được hai sheet mẫu. |
| UI-N4-23 | Chưa chạy | — |
| UI-N4-24 | Chưa chạy | — |
| UI-N4-25 | Chưa chạy | — |

## Tích hợp

| Mã | Kết quả | Kiểm chứng |
|---|---|---|
| IT-N4-01 | Đạt | Sprint 2 kiểm tra dry-run, nhập chính thức và chặn trùng CCCD. |
| IT-N4-02 | Đạt | Sprint 4 đăng ký, nhập hai xe và xác nhận PATCH ngưng gửi. |
| IT-N4-03 | Đạt | Sprint 4 nhập ba chỉ số, cập nhật điện và đối soát 1.540.000 đồng. |
| IT-N4-04 | Đạt | Sprint 4 nhập tồn đầu kỳ và đối soát tổng 1.990.000 đồng. |

Ảnh và bản chụp kết quả nằm trong [thư mục bằng chứng](../evidence/evidence.md).
