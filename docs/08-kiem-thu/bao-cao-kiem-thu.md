# Báo cáo kiểm thử – BlueMoon-FMS

> File chung của nhóm, mỗi người viết một mục. Dưới đây là **mục của Người 2 (Linh) – Dân cư**.

---

## Mục 2 – Dân cư (Căn hộ, Hộ khẩu, Nhân khẩu) – Linh

### 2.1 Phạm vi
UC04 Quản lý hộ khẩu, UC05 Quản lý nhân khẩu (trừ import Excel), UC07 Tra cứu & lịch sử biến động; 11 API trong `residence/adapters/inbound/`; 6 màn hình trong `frontend/src/features/residence/`.

### 2.2 Tổng hợp test case

| Loại | File | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-02-dan-cu.md` | 22 | 8 (bằng unit test) | 8 | 0 | 14 |
| Giao diện | `ui-testcases-02-dan-cu.md` | 30 | 0 | – | – | 30 |
| Tích hợp | `integration-testcases-02-dan-cu.md` | 8 | 0 (thiếu PostgreSQL) | – | – | 8 |
| **Tổng** | | **60** | **8** | **8** | **0** | **52** |

Ghi chú: 8 ca chức năng được tính là "đã chạy" vì có 2 hàm unit test kiểm tra và cả 2 đều đạt (`test_household_code_and_split_rule`: FT-DC-01..03; `test_resident_validation_and_br05_rules`: FT-DC-08, 09, 13, 14, 15). 5 ca thuộc test integration (FT-DC-06, 07, 20, 21, 22) chưa tính vì test bị skip. Chi tiết: `ket-qua/02-dan-cu.md`.

### 2.3 Kết quả test tự động
6 passed · 1 skipped · 0 failed (14/12/2026, Python 3.14.3, commit `958ef52`).

### 2.4 Lỗi / rủi ro phát hiện khi đọc code

| # | Mô tả | Mức độ | Đề xuất |
|---|---|---|---|
| R1 | Ô chọn "Chủ hộ mới" trong hộp thoại Đổi chủ hộ liệt kê cả người đã chuyển đi / đã mất; backend có chặn nhưng người dùng chỉ biết sau khi bấm Xác nhận | Thấp | Lọc danh sách theo trạng thái còn cư trú ngay trên giao diện |
| R2 | Đổi chủ hộ, tách hộ, chuyển đi của chủ hộ chưa có test integration tự động | Trung bình | Bổ sung IT-DC-06, 07, 08 vào `test_sprint1_e2e.py` hoặc file mới |
| R3 | Unit test chưa kiểm tra họ tên quá ngắn và giới tính không hợp lệ dù `validate_resident_payload` có xử lý | Thấp | Thêm 2 dòng `pytest.raises` vào `test_resident_validation_and_br05_rules` |
| R4 | Test integration chỉ chạy khi có PostgreSQL nên dễ bị bỏ qua khi chạy trên máy cá nhân | Trung bình | Chạy trong CI có dịch vụ PostgreSQL |

### 2.5 Kết luận
Các quy tắc cốt lõi của phần Dân cư (BR01, BR02, BR05, định dạng CCCD, sinh mã hộ) đã có test tự động và **đều đạt**. Cần chạy bổ sung test integration với PostgreSQL và 30 ca UI trước khi kết luận phần này đạt toàn bộ.

---

## Phần 1 – Nền tảng, Đăng nhập & Phân quyền (Người 1)

### 1.1 Phạm vi
`backend/app/shared/**`, `backend/app/config/`, `backend/app/main.py`, `backend/app/bootstrap.py`, `backend/app/seed.py`, module `identity` (UC01 đăng nhập, UC02 đổi mật khẩu/đăng xuất), module `audit` (UC18 nhật ký truy cập), 19 bảng của `alembic/versions/0001_initial_19_tables.py` + bảng `CAU_HINH_HE_THONG`; giao diện `frontend/src/features/auth/` (trang Đăng nhập) và `frontend/src/features/admin/` (4 tab Quản trị).

### 1.2 Tổng hợp test case

| Loại | File | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-01-nen-tang-dang-nhap.md` | 16 | 16 | 16 | 0 | 0 |
| Giao diện | `ui-testcases-01-nen-tang-dang-nhap.md` | 40 | 0 | 0 | 0 | 40 |
| Tích hợp | `integration-testcases-01-nen-tang-dang-nhap.md` | 10 | 9 | 9 | 0 | 1 |
| **Tổng** | | **66** | **25** | **25** | **0** | **41** |

### 1.3 Nhận xét

- **25/66 ca đã chạy và đạt, 0 lỗi**: 16/16 ca chức năng và 9/9 ca tích hợp của luồng sprint 1. Hai nhóm này chạy trên **bản sao đầy đủ mã nguồn của repo tham khảo** (`uv run pytest`, Python 3.12.13, pytest 9.2.0, PostgreSQL trong Docker) vì repo nhóm mới có phần của Người 1 và Người 2. Lệnh và kết quả thật: `31 passed` cho toàn bộ unit test, `20 passed` cho 20 hàm liên quan phần 1, `1 passed` cho `test_sprint1_e2e.py`. Chi tiết: `ket-qua/01-nen-tang-dang-nhap.md`.
- **40 ca giao diện chưa chạy** và 1 ca tích hợp (IT-N1-10) chưa có test tự động. Giao diện chưa dựng được vì repo nhóm thiếu `features/billing`, `features/dashboard` và API thiếu module `billing`/`reporting` mà `app/main.py` có `include_router`; IT-N1-10 cần bổ sung test cho `change_password`.
- 16 ca chức năng ánh xạ **1-1** với 16 hàm pytest thật trong 6 tệp: `test_residence_and_identity.py` (2 hàm phần identity), `test_security_hardening.py` (2), `test_system_settings.py` (3), `test_money_and_pii.py` (3), `test_architecture_boundaries.py` (5), `test_health_api.py` (1).
- 40 ca giao diện trải trên 5 màn hình (Đăng nhập 9, khung Quản trị + Nhật ký 8, Tài khoản nội bộ 10, Phân quyền 6, Cài đặt 7), mỗi màn hình đều có nhóm ca "mở trang / nhập đúng / nhập sai hoặc để trống / sửa / vai trò khác không được phép".
- 10 ca tích hợp dựa trên `test_sprint1_e2e.py`: 9 ca đã có trong hàm test, 1 ca đề xuất bổ sung (đổi mật khẩu thu hồi mọi phiên).
- Đọc code phát hiện 7 điểm cần cải thiện, đáng chú ý: giao diện thêm quy tắc trùng vẫn báo thành công dù server trả `added = false`; ADMIN có thể tự khóa/ tự hạ vai trò của chính mình; tab Nhật ký chưa có phân trang và bộ lọc dù API hỗ trợ; chưa có test tự động cho `change_password`.

---

## Phần 5 – Tạm trú/vắng, Báo cáo, Nhắc nợ & Triển khai (Người 5 – Đỗ Tuấn Anh)

### 5.1 Phạm vi
`UC06` Tạm trú/tạm vắng, `UC13` Nhắc nợ qua Outbox, `UC14` Thống kê thu phí, `UC15` Thống kê dân cư, `UC16` Xuất báo cáo Excel/PDF; các API trong `residence/.../temp_residence_router.py` (4 endpoint) và `reporting/adapters/inbound/router.py` (6 endpoint); giao diện `TempResidencePage.tsx`, `TempResidenceModals.tsx`, `DashboardPage.tsx`; hạ tầng Docker Compose (8 container) & kiểm thử `test_sprint4_e2e.py`.

### 5.2 Tổng hợp test case

| Loại | File | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-05-tam-tru-bao-cao-trien-khai.md` | 14 | 11 | 11 | 0 | 3 |
| Giao diện | `ui-testcases-05-tam-tru-bao-cao-trien-khai.md` | 16 | 5 | 5 | 0 | 11 |
| Tích hợp | `integration-testcases-05-tam-tru-bao-cao-trien-khai.md` | 4 | 0 | – | – | 4 |
| **Tổng** | | **34** | **16** | **16** | **0** | **18** |

### 5.3 Ghi chú & nhận xét khi chạy thử & đọc code
- **Trạng thái thực thi (16/12/2026 trên bản đầy đủ `958ef52`):** đã chạy `pytest tests/unit/test_residence_sprint2.py tests/unit/test_reporting_and_excel_imports.py` (`6 passed`) và toàn bộ `tests/unit` (`31 passed`), đồng thời dựng stack 8 container Docker xác nhận 5 ca giao diện (`UI-N5-01, 07, 10, 12, 13`) và dashboard Grafana hoạt động đúng. Chi tiết & ảnh chụp xem tại `ket-qua/05-tam-tru-bao-cao-trien-khai.md`.
- **Đối chiếu hàm test sẵn có trong repo tham khảo (`958ef52`):** `test_temp_residence_rules_and_demographics` (unit), `test_outbox_reminder_policy_and_email_template` (unit), `test_excel_and_pdf_exporters` (unit), `test_exporters_neutralize_formula_injection_and_escape_pdf_xml` (unit) và `test_sprint4_vehicles_meters_outbox_stats_and_exports_e2e` (integration, chưa chạy do cần PostgreSQL test).
- **Điểm cần lưu ý khi vận hành:** trên Windows dùng Docker Compose v5 cần đặt `COMPOSE_BAKE=false` khi build `nginx`; khi chạy bằng `docker compose up -d --build`, container `bluemoon_api` sẽ thực thi nhắc nợ qua SMTP thật nếu cấu hình `smtp_host`/`smtp_password`; môi trường dev/test cần cấu hình đúng hoặc giữ mock `EmailSenderPort` khi test tự động.


## Mục 3 – Thu phí (Huynh Thanh Tuan)

Phạm vi UC08, UC09, UC10, UC19. Dữ liệu dùng là mẫu cục bộ. Kết quả ngày 14/12/2026 trên repo tham khảo `958ef52`.

| Nhóm | Số ca | Đã xác nhận đạt | Lỗi xác nhận | Chưa xác nhận |
| --- | ---: | ---: | ---: | ---: |
| Chức năng | 10 | 10 | 0 | 0 |
| Tích hợp | 5 | 5 | 0 | 0 |
| Giao diện | 25 | 25 | 0 | 0 |
| **Tổng** | **40** | **40** | **0** | **0** |

Kết quả giao diện gồm 24 ca kiểm tra trên trình duyệt và 1 ca phân quyền xác nhận qua API. 17 unit test và 1 test E2E đều đạt. Chưa nghiệm thu trên môi trường triển khai.

[Chi tiết kết quả và ảnh thử](ket-qua/03-thu-phi.md)

### Số liệu chuyển Người 4 tổng hợp

Có **3 file test chuyên biệt Thu phí**, gồm 2 file đơn vị và 1 file E2E. Phần đọc hiểu còn có **4 file test chung**. Bộ ca Người 3 thiết kế gồm **10 ca chức năng, 25 ca giao diện và 5 tình huống tích hợp**. Tổng là **40 ca**, không cộng lại số hàm pytest vì chúng đã bao phủ các ca tương ứng trong bảng.


## Phần 4 – Phương tiện, chỉ số và nhập Excel (Khanh)

Phạm vi UC11, UC12 và UC20. Đợt kiểm thử ngày 16/12/2026 dùng dữ liệu giả, Chrome và PostgreSQL 16.16. Đã kiểm chứng 15/40 ca. Chi tiết phân biệt lần chạy trên repo nhóm và repo tham khảo ở [kết quả Phần 4](ket-qua/04-xe-chi-so-import.md).

| Loại | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---:|---:|---:|---:|---:|
| Chức năng | 11 | 6 | 6 | 0 | 5 |
| Giao diện | 25 | 5 | 5 | 0 | 20 |
| Tích hợp | 4 | 4 | 4 | 0 | 0 |
| **Tổng** | **40** | **15** | **15** | **0** | **25** |

Bản repo nhóm gặp lỗi nạp Excel adapter khi chạy cả bộ backend. Hai bài E2E Sprint 2/4 đạt trên repo mẫu `958ef52`. Kết quả trên repo mẫu dùng để đối chiếu luồng nghiệp vụ. [Báo cáo lỗi](bug-report.md) · [Ảnh và kết quả chạy](evidence/evidence.md).

## Tổng số ca kiểm thử của nhóm

| Phần | Người phụ trách | Chức năng | Giao diện | Tích hợp | Tổng ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Nguyễn Văn Lưu | 16 | 40 | 10 | 66 | 25 | 25 | 0 | 41 |
| 2 | Linh | 22 | 30 | 8 | 60 | 8 | 8 | 0 | 52 |
| 3 | Huỳnh Thanh Tuấn | 10 | 25 | 5 | 40 | 40 | 40 | 0 | 0 |
| 4 | Khanh | 11 | 25 | 4 | 40 | 15 | 15 | 0 | 25 |
| 5 | Đỗ Tuấn Anh | 14 | 16 | 4 | 34 | 16 | 16 | 0 | 18 |
| **Tổng nhóm** | | **73** | **136** | **31** | **240** | **104** | **104** | **0** | **136** |

Số liệu Phần 1, 2, 3 và 5 lấy từ các mục đã có trong báo cáo này. Bảng tính theo mã ca kiểm thử do từng người thiết kế. Các hàm pytest đã dùng làm bằng chứng cho những ca đó và không cộng thêm vào tổng. Lỗi nạp bộ test ở repo nhóm được ghi trong báo cáo lỗi, tách khỏi kết quả của từng ca đã chạy.
