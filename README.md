Tài liệu đọc hiểu – nguồn: oneshot1080/BlueMoon-FMS

# Project Blue Moon

Bài tập nhóm môn **Nhập môn Công nghệ phần mềm** – đọc hiểu dự án tham khảo **BlueMoon-FMS** (hệ thống quản lý thu phí và dân cư chung cư BlueMoon) và hoàn thiện các mục trong checklist của nhóm.

- Nguồn mã đọc hiểu: repo tham khảo `oneshot1080/BlueMoon-FMS` (commit `958ef52`). Nhóm **không viết lại code**: 190 file của repo tham khảo được chia cho 5 người, mỗi file chỉ thuộc đúng một người, sao chép **nguyên vẹn, cùng đường dẫn** để đọc và ghi chú.
- Các tài liệu trong `docs/` và `slides/` do nhóm viết thêm (được phép dùng AI để viết nháp, nhưng có đọc lại và sửa cho khớp dự án).
- Dữ liệu trong tài liệu (họ tên, CCCD, email) đều là **dữ liệu giả**.

## Phân công

| Người | Phần việc | Số file phải đọc & commit | Tài liệu được giao đọc |
|---|---|---|---|
| Người 1 – Nguyễn Văn Lưu | Nền tảng, Đăng nhập & Phân quyền | 55 | D05 Thiết kế kiến trúc |
| Người 2 – Nguyễn Đào Khánh Linh | Dân cư (Căn hộ, Hộ khẩu, Nhân khẩu) | 41 | D02 Đặc tả yêu cầu (SRS) |
| Người 3 – Huỳnh Thanh Tuấn | Thu phí (Khoản thu, Đợt thu, Phiếu thu) | 32 | D03 Quy trình & Kế hoạch |
| Người 4 – Trần Bảo Khanh | Phương tiện, Chỉ số, Import Excel & Kiểm thử | 30 | D04 Vận hành dự án |
| Người 5 – Đỗ Tuấn Anh | Tạm trú/vắng, Báo cáo & Triển khai | 32 | D01 Thông tin chung |

## Nội dung – Phần 1: Nền tảng, Đăng nhập & Phân quyền (Người 1)

#### Mã nguồn đã đọc (giữ nguyên từ repo tham khảo)

| Nhóm | Đường dẫn |
|---|---|
| Khởi tạo repo, quy ước dự án | `README.md`, `AGENT.md`, `LICENSE`, `.env.example`, `.gitignore`, `.dockerignore`, `.pre-commit-config.yaml` |
| Cấu hình backend & Docker | `backend/pyproject.toml`, `backend/uv.lock`, `backend/Dockerfile`, `backend/.dockerignore`, `backend/alembic.ini`, `backend/alembic/env.py` |
| Migration 19 bảng | `backend/alembic/versions/0001_initial_19_tables.py`, `0002_system_settings_table.py` |
| Lớp dùng chung (shared) | `backend/app/shared/` (domain, application, adapters: persistence, crypto, secrets, logging, files) |
| Cấu hình & khởi tạo ứng dụng | `backend/app/config/`, `backend/app/bootstrap.py`, `backend/app/main.py`, `backend/app/seed.py` |
| Module đăng nhập & quản trị | `backend/app/modules/identity/` |
| Module nhật ký truy cập | `backend/app/modules/audit/` |
| Trang Đăng nhập & Quản trị | `frontend/src/features/auth/`, `frontend/src/features/admin/` |
| Tài liệu kiến trúc D05 | `docs/D05_Thiet_ke_kien_truc.docx` |

#### Tài liệu nhóm viết

| Mục checklist | File |
|---|---|
| Ghi chú đọc hiểu + tổng kết | [docs/doc-hieu/01-nen-tang-dang-nhap.md](docs/doc-hieu/01-nen-tang-dang-nhap.md) |
| Product Vision | [docs/01-tam-nhin/product-vision.md](docs/01-tam-nhin/product-vision.md) |
| User Stories (8) | [docs/04-user-stories/01-nen-tang-dang-nhap.md](docs/04-user-stories/01-nen-tang-dang-nhap.md) |
| Prototype / wireframe | [docs/05-prototype/01-nen-tang-dang-nhap/](docs/05-prototype/01-nen-tang-dang-nhap/README.md) |
| Sơ đồ lớp (5 module) | [docs/06-uml/class.md](docs/06-uml/class.md) |
| ERD 19 bảng + mô tả cột | [docs/07-database/erd.md](docs/07-database/erd.md) |
| Test case chức năng | [docs/08-kiem-thu/functional-testcases-01-nen-tang-dang-nhap.md](docs/08-kiem-thu/functional-testcases-01-nen-tang-dang-nhap.md) |
| Test case giao diện | [docs/08-kiem-thu/ui-testcases-01-nen-tang-dang-nhap.md](docs/08-kiem-thu/ui-testcases-01-nen-tang-dang-nhap.md) |
| Test case tích hợp | [docs/08-kiem-thu/integration-testcases-01-nen-tang-dang-nhap.md](docs/08-kiem-thu/integration-testcases-01-nen-tang-dang-nhap.md) |
| Kết quả chạy test | [docs/08-kiem-thu/ket-qua/01-nen-tang-dang-nhap.md](docs/08-kiem-thu/ket-qua/01-nen-tang-dang-nhap.md) |
| Báo cáo kiểm thử (mục 1) | [docs/08-kiem-thu/bao-cao-kiem-thu.md](docs/08-kiem-thu/bao-cao-kiem-thu.md) |
| Regression checklist (mục 1) | [docs/08-kiem-thu/regression-checklist.md](docs/08-kiem-thu/regression-checklist.md) |
| Design pattern Singleton | [docs/09-design-pattern/singleton.md](docs/09-design-pattern/singleton.md) |
| Mã nguồn & cách build | [docs/10-trien-khai/source-build.md](docs/10-trien-khai/source-build.md) |
| CSDL & tài khoản | [docs/10-trien-khai/db-tai-khoan.md](docs/10-trien-khai/db-tai-khoan.md) |
| Sprint 1 / Sprint 2 (phần 1) | [docs/03-sprint/sprint-1-backlog.md](docs/03-sprint/sprint-1-backlog.md), [docs/03-sprint/sprint-2-backlog.md](docs/03-sprint/sprint-2-backlog.md) |
| Tổng hợp API / giao diện | [docs/11-tong-hop/api-01-nen-tang-dang-nhap.md](docs/11-tong-hop/api-01-nen-tang-dang-nhap.md), [docs/11-tong-hop/ui-01-nen-tang-dang-nhap.md](docs/11-tong-hop/ui-01-nen-tang-dang-nhap.md) |
| Slide (3 trang) | [slides/01-nen-tang-dang-nhap.md](slides/01-nen-tang-dang-nhap.md) |

## Nội dung – Phần 2: Dân cư (Người 2)

#### Mã nguồn đã đọc (giữ nguyên từ repo tham khảo)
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

#### Tài liệu nhóm viết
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
