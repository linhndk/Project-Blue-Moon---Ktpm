# Project Blue Moon

Bài tập nhóm môn **Nhập môn Công nghệ phần mềm** – đọc hiểu dự án tham khảo **BlueMoon-FMS** (hệ thống quản lý thu phí và dân cư chung cư BlueMoon) và hoàn thiện các mục trong checklist của nhóm.

Repo này chứa **phần của Người 2 – Linh: Dân cư (Căn hộ, Hộ khẩu, Nhân khẩu)**.

- Nguồn mã đọc hiểu: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`). 41 file mã nguồn của phần Dân cư được sao chép **nguyên vẹn, cùng đường dẫn** để đọc và ghi chú; nhóm không viết lại code.
- Các tài liệu trong `docs/` và `slides/` do nhóm viết thêm.

## Nội dung

### Mã nguồn đã đọc (giữ nguyên từ repo tham khảo)
| Nhóm | Đường dẫn |
|---|---|
| Domain dân cư | `backend/app/modules/residence/domain/` |
| Use case | `backend/app/modules/residence/application/` |
| ORM, repository | `backend/app/modules/residence/adapters/outbound/` |
| API | `backend/app/modules/residence/adapters/inbound/` |
| Khung frontend | `frontend/` (cấu hình, `src/main.tsx`, `src/App.tsx`, `src/app/`, `src/shared/`) |
| Trang Hộ khẩu | `frontend/src/features/residence/` |
| Test | `backend/tests/unit/test_residence_*.py`, `backend/tests/integration/test_sprint1_e2e.py` |
| Tài liệu yêu cầu D02 | `docs/D02_Dac_ta_yeu_cau_SRS.docx` |

### Tài liệu nhóm viết
| Mục checklist | File |
|---|---|
| Ghi chú đọc hiểu + tổng kết | [docs/doc-hieu/02-dan-cu.md](docs/doc-hieu/02-dan-cu.md) |
| Product Backlog (20 PBI) | [docs/02-backlog/product-backlog.md](docs/02-backlog/product-backlog.md) |
| Trạng thái Sprint 1–2 | [docs/03-sprint/trang-thai-02-dan-cu.md](docs/03-sprint/trang-thai-02-dan-cu.md) |
| User Stories (11) | [docs/04-user-stories/02-dan-cu.md](docs/04-user-stories/02-dan-cu.md) |
| Prototype / wireframe (6 màn hình) | [docs/05-prototype/02-dan-cu/](docs/05-prototype/02-dan-cu/README.md) |
| Sơ đồ Use Case | [docs/06-uml/use-case.md](docs/06-uml/use-case.md) |
| Sơ đồ thành phần | [docs/06-uml/component.md](docs/06-uml/component.md) |
| ERD phần Dân cư | [docs/07-database/erd-02-dan-cu.md](docs/07-database/erd-02-dan-cu.md) |
| Test case chức năng (22) | [docs/08-kiem-thu/functional-testcases-02-dan-cu.md](docs/08-kiem-thu/functional-testcases-02-dan-cu.md) |
| Test case giao diện (30) | [docs/08-kiem-thu/ui-testcases-02-dan-cu.md](docs/08-kiem-thu/ui-testcases-02-dan-cu.md) |
| Test case tích hợp (8) | [docs/08-kiem-thu/integration-testcases-02-dan-cu.md](docs/08-kiem-thu/integration-testcases-02-dan-cu.md) |
| Kết quả chạy test | [docs/08-kiem-thu/ket-qua/02-dan-cu.md](docs/08-kiem-thu/ket-qua/02-dan-cu.md) |
| Báo cáo kiểm thử (mục 2) | [docs/08-kiem-thu/bao-cao-kiem-thu.md](docs/08-kiem-thu/bao-cao-kiem-thu.md) |
| Regression checklist (mục 2) | [docs/08-kiem-thu/regression-checklist.md](docs/08-kiem-thu/regression-checklist.md) |
| Kiến trúc Hexagonal (thay cho MVC) | [docs/09-design-pattern/hexagonal-architecture.md](docs/09-design-pattern/hexagonal-architecture.md) |
| Ma trận truy vết (20 UC) | [docs/traceability-matrix.md](docs/traceability-matrix.md) |
| Tổng hợp API / giao diện | [docs/11-tong-hop/api-02-dan-cu.md](docs/11-tong-hop/api-02-dan-cu.md), [docs/11-tong-hop/ui-02-dan-cu.md](docs/11-tong-hop/ui-02-dan-cu.md) |
| Slide (3 trang) | [slides/02-dan-cu.md](slides/02-dan-cu.md) |

## Chạy test phần Dân cư

```bash
cd backend
uv sync                      # cài thư viện (cần Python 3.12+ và uv)
uv run pytest tests/unit/test_residence_and_identity.py tests/unit/test_residence_sprint2.py -v
```

Repo này chỉ chứa phần Dân cư nên muốn chạy test cần mã nguồn đầy đủ của repo tham khảo. Kết quả nhóm đã chạy: **6 passed, 1 skipped** (xem `docs/08-kiem-thu/ket-qua/02-dan-cu.md`).

Dữ liệu trong tài liệu (họ tên, CCCD, email) đều là **dữ liệu giả**.
