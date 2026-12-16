# Sprint Backlog – Sprint 2: Nhân khẩu, Tạm trú/vắng, Import Excel & Chuẩn hóa dữ liệu đầu kỳ

> Người viết: **Nguyễn Văn Lưu (Người 1)** · Thời gian theo D03: **02/11/2026 – 15/11/2026** (T7–T8)
> Nguồn: D03 mục "Bước 2-1. Kế hoạch tổng thể" (dòng *Sprint 2 (T7–T8): Nhân khẩu, Tạm trú/vắng, Import Excel & Chuẩn hóa mẫu DL đầu kỳ* – sản phẩm đầu ra *Increment v0.2, đủ module dân cư (mốc M2)*), `docs/02-backlog/product-backlog.md`.
> Cột **Trạng thái**: `[x]` = đã có trong mã nguồn repo tham khảo (commit `958ef52`); `—` = phần của người khác, theo dõi ở tài liệu của người phụ trách.

| Mã PBI | User story / chức năng | Ưu tiên | Điểm | Sprint | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| PBI-05 | *(Người 2)* Thêm / sửa nhân khẩu, mã hóa CCCD, chuyển đi – khai tử (BR05) | Cao | 5 | 2 | [x] | `POST/PATCH /api/v1/nhan-khau`; hoàn thành theo `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-06 | *(Người 5)* Đăng ký, gia hạn, kết thúc tạm trú / tạm vắng | TB | 5 | 2 | [x] | `GET/POST /api/v1/tam-tru-vang`, `PATCH /api/v1/tam-tru-vang/{record_id}`; chi tiết ở `docs/doc-hieu/05-tam-tru-bao-cao-trien-khai.md` |
| PBI-07 | *(Người 2)* Tra cứu nhân khẩu & lịch sử biến động hộ | TB | 3 | 2 | [x] | `GET /api/v1/nhan-khau?q=`; hoàn thành theo `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-15 | *(Người 5)* Thống kê dân cư theo tuổi, giới tính, trạng thái cư trú | TB | 3 | 2 | [x] | `GET /api/v1/thong-ke/dan-cu`; chi tiết ở `docs/doc-hieu/05-tam-tru-bao-cao-trien-khai.md` |
| PBI-20 | *(Người 4)* Chốt dữ liệu & công nợ đầu kỳ (import, đối soát trước Go-live) | Cao | 5 | 2 | — | `POST /api/v1/dot-thu/import-ton-dau-ky`; theo dõi ở tài liệu Người 4 |

**Tổng Sprint 2: 21/21 SP** (PBI-05 5 · PBI-06 5 · PBI-07 3 · PBI-15 3 · PBI-20 5), khớp cam kết sprint trong D03 – Increment v0.2 (mốc M2: hoàn chỉnh phân hệ dân cư).

## Phần Người 1 trong Sprint 2

Không có PBI đăng nhập / tài khoản / phân quyền / nhật ký nào được xếp vào Sprint 2 (cả 4 PBI này đã xong ở Sprint 1). Việc của Người 1 trong sprint là bảo trì nền tảng:

| # | Việc | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Giữ `seed.py` đồng bộ: mỗi endpoint mới của Người 2–5 phải có rule tương ứng trong `CASBIN_RULE` | [x] | Đã có rule cho `nhan-khau`, `tam-tru-vang`, `thong-ke/dan-cu`, `bao-cao/dan-cu.xlsx` |
| 2 | Rà lại che dữ liệu trong nhật ký khi thêm nghiệp vụ mới | [x] | `sanitize_audit_payload` che `so_cccd`, `password`, 12 số CCCD trong chuỗi |
| 3 | Chạy lại test phần nền tảng mỗi khi merge vào `develop` (DoD: pytest xanh) | [ ] | 2 test nền tảng nằm trong `tests/unit/test_residence_and_identity.py`, nhóm mới chạy 1 lần (xem `docs/08-kiem-thu/ket-qua/02-dan-cu.md`) |
| 4 | Kiểm thử 2 lớp phân quyền khi Kế toán chỉ được xem hộ khẩu | [ ] | Nằm trong `integration/test_sprint1_e2e.py` — chạy 14/12/2026 với PostgreSQL trong Docker: **passed** |

**Tổng kết phần Người 1 – Sprint 2: 0 PBI mới, 0/21 SP** (không có PBI nào thuộc phần đăng nhập/tài khoản/phân quyền/nhật ký trong sprint này; 4 PBI của Người 1 đã hoàn thành ở Sprint 1).

## Phần Người 5 (Đỗ Tuấn Anh) trong Sprint 2 & Sprint 4

| Mã PBI | User story / chức năng | Điểm | Sprint | Trạng thái | Bằng chứng trong mã nguồn |
|---|---|---|---|---|---|
| PBI-06 | Đăng ký, gia hạn, kết thúc tạm trú / tạm vắng | 5 | 2 | [x] | `temp_residence.py`, `temp_residence_router.py`, `TempResidencePage.tsx`, `TempResidenceModals.tsx` |
| PBI-15 | Thống kê dân cư theo độ tuổi, giới tính, trạng thái cư trú | 3 | 2 | [x] | `get_demographics_stats()`, `GET /thong-ke/dan-cu`, `DashboardPage.tsx`, `test_temp_residence_rules_and_demographics` |
| PBI-13 | Gửi nhắc nợ tự động qua PostgreSQL Outbox | 5 | 4 | [x] | `outbox_policy.py`, `ReportingUseCases.queue_debt_reminders`, `POST/GET /dot-thu/{id}/nhac-no`, `test_sprint4_e2e.py` |
| PBI-14 | Thống kê khoản thu & công nợ | 3 | 4 | [x] | `GET /thong-ke/thu-phi`, `PostgresReportingQuery.get_billing_summary_stats`, `DashboardPage.tsx` |
| PBI-16 | Xuất báo cáo dân cư & thu phí (Excel / PDF) | 3 | 4 | [x] | `GET /bao-cao/thu-phi.xlsx`, `.pdf`, `/bao-cao/dan-cu.xlsx`, `document_exporters.py`, `test_excel_and_pdf_exporters` |

**Tổng kết phần Người 5:** Sprint 2 hoàn thành **2/2 PBI (8/8 SP)**; Sprint 4 hoàn thành **3/3 PBI (11/11 SP)** — tổng **5/5 PBI (19/19 SP)**.

## Phạm vi Người 3 – Huynh Thanh Tuan

Mục tiêu Sprint 2 theo D03 là hoàn thiện dữ liệu dân cư và mẫu Excel cho dữ liệu đầu kỳ. Đầu ra dự kiến là Increment v0.2 tại M2. Người 3 chưa có PBI Thu phí được giao trong sprint này, nên phần Thu phí là **0 SP**.

| PBI liên quan | Người phụ trách theo backlog | Vai trò đối với Thu phí | Trạng thái đối chiếu |
| --- | --- | --- | --- |
| PBI-07 | Người 2 | Cung cấp tra cứu dữ liệu hộ hiện hành trước khi phát sinh công nợ. | Đã có trong mã nguồn |
| PBI-20 | Người 4 | Chuẩn hóa dữ liệu đầu kỳ và theo dõi nhập nợ đầu kỳ. | Chuẩn hóa mẫu thuộc Sprint 2. Chức năng nhập nợ thuộc phạm vi Người 4. |

Theo Product Backlog, Người 3 phụ trách PBI-08 (5 SP), PBI-09 (8 SP), PBI-10 (8 SP) và PBI-19 (3 SP) ở Sprint 3, tổng **24 SP**. Bốn PBI có chức năng tương ứng trong mã nguồn. [Product Backlog](../02-backlog/product-backlog.md) · [Ghi chú Thu phí](../doc-hieu/03-thu-phi.md)

### Kiểm tra trạng thái Sprint 2 theo phạm vi Thu phí

Không có PBI Thu phí để đánh dấu trong Sprint 2. Dữ liệu cư dân và mẫu nhập đầu kỳ là đầu vào. Các PBI-08, PBI-09, PBI-10 và PBI-19 của Người 3 bắt đầu ở Sprint 3.


### Cập nhật PBI-20 – Người 4 (Khanh)

Đã chuẩn hóa và chuyển bộ ba mẫu vào `templates/migration/`. Luồng nhập tồn đầu kỳ có endpoint `POST /api/v1/dot-thu/import-ton-dau-ky` và hộp thoại trong tab Đợt thu. Người kiểm thử chạy dry-run, soát mã hộ và số tiền trước khi xác nhận ghi.

Ngày 16/12/2026, ca tích hợp tồn đầu kỳ đạt trên repo tham khảo với PostgreSQL 16.16. Trạng thái nghiệm thu trên repo nhóm còn phụ thuộc vào việc khôi phục Excel adapter. [Kết quả kiểm thử Phần 4](../08-kiem-thu/ket-qua/04-xe-chi-so-import.md).
