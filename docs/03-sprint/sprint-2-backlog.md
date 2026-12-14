# Sprint Backlog – Sprint 2: Nhân khẩu, Tạm trú/vắng, Import Excel & Chuẩn hóa dữ liệu đầu kỳ

> Người viết: **Nguyễn Văn Lưu (Người 1)** · Thời gian theo D03: **02/11/2026 – 15/11/2026** (T7–T8)
> Nguồn: D03 mục "Bước 2-1. Kế hoạch tổng thể" (dòng *Sprint 2 (T7–T8): Nhân khẩu, Tạm trú/vắng, Import Excel & Chuẩn hóa mẫu DL đầu kỳ* – sản phẩm đầu ra *Increment v0.2, đủ module dân cư (mốc M2)*), `docs/02-backlog/product-backlog.md`.
> Cột **Trạng thái**: `[x]` = đã có trong mã nguồn repo tham khảo (commit `958ef52`); `—` = phần của người khác, theo dõi ở tài liệu của người phụ trách.

| Mã PBI | User story / chức năng | Ưu tiên | Điểm | Sprint | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| PBI-05 | *(Người 2)* Thêm / sửa nhân khẩu, mã hóa CCCD, chuyển đi – khai tử (BR05) | Cao | 5 | 2 | [x] | `POST/PATCH /api/v1/nhan-khau`; hoàn thành theo `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-06 | *(Người 5)* Đăng ký, gia hạn, kết thúc tạm trú / tạm vắng | TB | 5 | 2 | — | `GET/POST /api/v1/tam-tru-vang`, `PATCH /api/v1/tam-tru-vang/{record_id}`; theo dõi ở tài liệu Người 5 |
| PBI-07 | *(Người 2)* Tra cứu nhân khẩu & lịch sử biến động hộ | TB | 3 | 2 | [x] | `GET /api/v1/nhan-khau?q=`; hoàn thành theo `docs/03-sprint/trang-thai-02-dan-cu.md` |
| PBI-15 | *(Người 5)* Thống kê dân cư theo tuổi, giới tính, trạng thái cư trú | TB | 3 | 2 | — | `GET /api/v1/thong-ke/dan-cu`; theo dõi ở tài liệu Người 5 |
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
