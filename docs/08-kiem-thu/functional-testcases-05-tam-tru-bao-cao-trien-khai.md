# Test case chức năng – Phần Tạm trú/vắng, Báo cáo, Nhắc nợ & Dashboard

> Người viết: **Đỗ Tuấn Anh (Người 5)** · Phạm vi: `UC06` Tạm trú/tạm vắng, `UC13` Nhắc nợ Outbox, `UC14` Thống kê thu phí, `UC15` Thống kê dân cư, `UC16` Xuất báo cáo Excel/PDF.
> Cột "Tự động hóa" ghi hàm pytest trong repo tham khảo (commit `958ef52`) kiểm tra ca đó (nếu có).

| Mã TC | Chức năng | Dữ liệu vào | Kết quả mong đợi | Quy tắc | Tự động hóa |
|---|---|---|---|---|---|
| FT-N5-01 | Kiểm tra khoảng ngày tạm trú/vắng hợp lệ | `tu_ngay = 2026-11-01`, `den_ngay = 2026-11-10` | Hợp lệ, không ném lỗi | — | `test_temp_residence_rules_and_demographics` |
| FT-N5-02 | Chặn ngày kết thúc nhỏ hơn ngày bắt đầu | `tu_ngay = 2026-11-10`, `den_ngay = 2026-11-01` | `ValidationError` ("Ngày kết thúc...") | — | `test_temp_residence_rules_and_demographics` |
| FT-N5-03 | Gia hạn tạm trú/vắng đang hiệu lực | `trang_thai = HIEU_LUC`, `den_ngay = 2026-12-01` | Hợp lệ; trạng thái `HET_HAN` bị từ chối `ValidationError` | — | `test_temp_residence_rules_and_demographics` |
| FT-N5-04 | Xác định hồ sơ sắp hết hạn (≤ 7 ngày) | `den_ngay = 2026-11-20`, `as_of = 2026-11-17` | Trả `True` (còn 3 ngày); `2026-12-10` trả `False` | — | `test_temp_residence_rules_and_demographics` |
| FT-N5-05 | Phân nhóm độ tuổi & thống kê dân cư (UC15) | 3 nhân khẩu (`THUONG_TRU`, `TAM_TRU`, `DA_CHUYEN_DI`) | `active_total = 2`, chia đúng 4 nhóm `0-5`, `6-17`, `18-59`, `60+` và `by_gender` | — | `test_temp_residence_rules_and_demographics` |
| FT-N5-06 | Tạm trú dài hạn tạo nhân khẩu `TAM_TRU` | `loai = TAM_TRU`, `create_nhan_khau = True`, thiếu ngày sinh | `ValidationError` yêu cầu ngày sinh và giới tính | — | (qua API) |
| FT-N5-07 | Kết thúc tạm vắng khôi phục nhân khẩu | `PATCH /tam-tru-vang/{id}` → `HET_HAN` hoặc `DA_HUY` | Nhân khẩu liên kết đổi từ `TAM_VANG` → `THUONG_TRU` | — | (qua API) |
| FT-N5-08 | Chặn nhắc nợ đợt đã khóa sổ (BR08) | `dot_trang_thai = DA_KHOA` | `ConflictError` (409) | BR08 | `test_outbox_reminder_policy_and_email_template` |
| FT-N5-09 | Lập kế hoạch Outbox theo nợ & quota ngày | 4 hộ nợ (`sent_today = 299`, `daily_quota = 300`) | Hộ 1 → `DANG_CHO`, hộ 2 (không email) → `KHONG_CO_EMAIL`, hộ nợ 0đ bỏ qua, hộ 4 dừng vì hết quota | BR08 | `test_outbox_reminder_policy_and_email_template` |
| FT-N5-10 | Sinh tiêu đề & nội dung email nhắc nợ | `Đợt 11/2026`, `A-101`, `500,000 VNĐ` | Subject chứa `A-101`, body chứa `500,000 VNĐ` | — | `test_outbox_reminder_policy_and_email_template` |
| FT-N5-11 | Xuất báo cáo thu phí Excel & PDF | 1 dòng `BillingReportRow` | File `.xlsx` > 1 KB; file `.pdf` bắt đầu `%PDF-` | — | `test_excel_and_pdf_exporters` |
| FT-N5-12 | Xuất báo cáo dân cư Excel (che CCCD) | 1 dòng `ResidentReportRow` (`********2345`) | File `.xlsx` > 1 KB, không giải mã 12 số CCCD | NFR02 | `test_excel_and_pdf_exporters` |
| FT-N5-13 | Khử công thức chống CWE-1236 khi xuất Excel | Chuỗi bắt đầu `=`, `+`, `-`, `@` | `safe_excel_text` thêm dấu `'` ở đầu | — | (hàm `safe_excel_text`) |
| FT-N5-14 | Phân quyền xuất báo cáo dân cư (SoD) | Kế toán gọi `GET /bao-cao/dan-cu.xlsx` | `403 Forbidden` | BR06 | `test_sprint4_vehicles_meters_outbox_stats_and_exports_e2e` |

**Tổng:** 14 ca · 7 ca có unit test trực tiếp (`test_residence_sprint2.py`, `test_reporting_and_excel_imports.py`) · 1 ca có trong integration test (`test_sprint4_e2e.py`) · 6 ca kiểm thử qua API / bổ sung unit test.
