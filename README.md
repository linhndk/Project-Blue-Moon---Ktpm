## Nội dung – Phần 1: Nền tảng, Đăng nhập & Phân quyền (Người 1)

### Mã nguồn đã đọc (giữ nguyên từ repo tham khảo)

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

### Tài liệu nhóm viết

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

## Nội dung – Phần 4 của Khanh về xe, chỉ số và nhập Excel

| Mã nguồn | Đường dẫn |
|---|---|
| Xe và chỉ số | `backend/app/modules/billing/application/vehicles_meters.py` |
| Nhập dân cư và tồn đầu kỳ | `backend/app/modules/residence/application/resident_import.py`, `backend/app/modules/billing/application/opening_debt_import.py` |
| Giao diện | `frontend/src/features/billing/`, `frontend/src/features/residence/ResidenceImportModal.tsx` |
| Kiểm thử tự động | `backend/tests/unit/`, `backend/tests/integration/test_sprint2_e2e.py`, `backend/tests/integration/test_sprint4_e2e.py` |

| Tài liệu | File |
|---|---|
| Ghi chú đọc hiểu | [Phần 4](docs/doc-hieu/04-xe-chi-so-import.md) |
| User Stories | [Xe, chỉ số, nhập đầu kỳ](docs/04-user-stories/04-xe-chi-so-import.md) |
| Danh mục API và UI | [API](docs/11-tong-hop/api-04-xe-chi-so-import.md), [UI](docs/11-tong-hop/ui-04-xe-chi-so-import.md) |
| Prototype và thiết kế | [5 màn hình](docs/05-prototype/04-xe-chi-so-import/README.md), [Sơ đồ tuần tự](docs/06-uml/sequence.md), [ERD](docs/07-database/erd.md) |
| Ca kiểm thử | [Chức năng](docs/08-kiem-thu/functional-testcases-04-xe-chi-so-import.md), [Giao diện](docs/08-kiem-thu/ui-testcases-04-xe-chi-so-import.md), [Tích hợp](docs/08-kiem-thu/integration-testcases-04-xe-chi-so-import.md) |
| Dữ liệu và kết quả | [Ba tệp Excel giả](docs/08-kiem-thu/test-data/test-data.md), [Kết quả](docs/08-kiem-thu/ket-qua/04-xe-chi-so-import.md), [Ảnh kiểm thử](docs/08-kiem-thu/evidence/evidence.md) |
| Slide | [BlueMoon.pptx](slides/BlueMoon.pptx) |

## Nội dung – Phần 5: Tạm trú/vắng, Báo cáo & Triển khai (Người 5 – Đỗ Tuấn Anh)

### Mã nguồn đã đọc (giữ nguyên từ repo tham khảo)

| Nhóm | Đường dẫn |
|---|---|
| Tạm trú / tạm vắng (backend) | `backend/app/modules/residence/adapters/inbound/temp_residence_router.py`, `backend/app/modules/residence/application/temp_residence.py` |
| Trang Tạm trú / tạm vắng (frontend) | `frontend/src/features/residence/TempResidencePage.tsx`, `TempResidenceModals.tsx`, `useTempResidenceData.ts` |
| Module Báo cáo & Nhắc nợ Outbox | `backend/app/modules/reporting/` (`domain/`, `application/`, `adapters/`) |
| Trang Tổng quan (Dashboard) | `frontend/src/features/dashboard/DashboardPage.tsx`, `useDashboardData.ts` |
| Triển khai Docker & Nginx | `docker-compose.yml`, `infra/nginx/Dockerfile`, `infra/nginx/nginx.conf` |
| Giám sát LGTM (Prometheus, Grafana, Loki) | `infra/grafana/provisioning/`, `infra/loki/`, `infra/prometheus/`, `infra/promtail/` |
| Script Secrets, Sao lưu & Phục hồi | `scripts/init_dev_secrets.sh`, `scripts/backup_db.sh`, `scripts/restore_db.sh` |
| Kiểm thử tích hợp Sprint 4 | `backend/tests/integration/test_sprint4_e2e.py` |
| Tài liệu thông tin chung D01 | `docs/D01_Thong_tin_chung_du_an.docx` |

### Tài liệu phần 5 viết thêm

| Mục checklist | File |
|---|---|
| Ghi chú đọc hiểu + tổng kết | [docs/doc-hieu/05-tam-tru-bao-cao-trien-khai.md](docs/doc-hieu/05-tam-tru-bao-cao-trien-khai.md) |
| User Stories (10) | [docs/04-user-stories/05-tam-tru-bao-cao-trien-khai.md](docs/04-user-stories/05-tam-tru-bao-cao-trien-khai.md) |
| Prototype / wireframe (4 màn hình) | [docs/05-prototype/05-tam-tru-bao-cao-trien-khai/](docs/05-prototype/05-tam-tru-bao-cao-trien-khai/README.md) |
| Sơ đồ triển khai (Deployment) | [docs/06-uml/deployment.md](docs/06-uml/deployment.md) |
| ERD (mục 3.6–3.7: `TAM_TRU_TAM_VANG`, `LICH_SU_NHAC_NO`) | [docs/07-database/erd.md](docs/07-database/erd.md) |
| Test case chức năng (14) | [docs/08-kiem-thu/functional-testcases-05-tam-tru-bao-cao-trien-khai.md](docs/08-kiem-thu/functional-testcases-05-tam-tru-bao-cao-trien-khai.md) |
| Test case giao diện (16) | [docs/08-kiem-thu/ui-testcases-05-tam-tru-bao-cao-trien-khai.md](docs/08-kiem-thu/ui-testcases-05-tam-tru-bao-cao-trien-khai.md) |
| Test case tích hợp (4) | [docs/08-kiem-thu/integration-testcases-05-tam-tru-bao-cao-trien-khai.md](docs/08-kiem-thu/integration-testcases-05-tam-tru-bao-cao-trien-khai.md) |
| Kết quả kiểm thử (mục 5) | [docs/08-kiem-thu/ket-qua/05-tam-tru-bao-cao-trien-khai.md](docs/08-kiem-thu/ket-qua/05-tam-tru-bao-cao-trien-khai.md) |
| Báo cáo kiểm thử (mục 5) | [docs/08-kiem-thu/bao-cao-kiem-thu.md](docs/08-kiem-thu/bao-cao-kiem-thu.md) |
| Regression checklist (mục 5) | [docs/08-kiem-thu/regression-checklist.md](docs/08-kiem-thu/regression-checklist.md) |
| Design pattern Observer / Outbox | [docs/09-design-pattern/observer-outbox.md](docs/09-design-pattern/observer-outbox.md) |
| Hướng dẫn & Môi trường triển khai | [docs/10-trien-khai/huong-dan-trien-khai.md](docs/10-trien-khai/huong-dan-trien-khai.md), [docs/10-trien-khai/moi-truong.md](docs/10-trien-khai/moi-truong.md), [docs/10-trien-khai/demo.md](docs/10-trien-khai/demo.md) |
| Sprint 1 / Sprint 2 (mục 5) | [docs/03-sprint/sprint-1-backlog.md](docs/03-sprint/sprint-1-backlog.md), [docs/03-sprint/sprint-2-backlog.md](docs/03-sprint/sprint-2-backlog.md) |
| Tổng hợp API / giao diện | [docs/11-tong-hop/api-05-tam-tru-bao-cao-trien-khai.md](docs/11-tong-hop/api-05-tam-tru-bao-cao-trien-khai.md), [docs/11-tong-hop/ui-05-tam-tru-bao-cao-trien-khai.md](docs/11-tong-hop/ui-05-tam-tru-bao-cao-trien-khai.md) |
| Slide (3 trang) | [slides/05-tam-tru-bao-cao-trien-khai.md](slides/05-tam-tru-bao-cao-trien-khai.md) |

## Chạy test phần Dân cư

```bash
cd backend
uv sync                      # cài thư viện (cần Python 3.12+ và uv)
uv run pytest tests/unit/test_residence_and_identity.py tests/unit/test_residence_sprint2.py -v
```

Repo này chỉ chứa phần Dân cư nên muốn chạy test cần mã nguồn đầy đủ của repo tham khảo. Kết quả nhóm đã chạy: **6 passed, 1 skipped** (xem `docs/08-kiem-thu/ket-qua/02-dan-cu.md`).

Dữ liệu trong tài liệu (họ tên, CCCD, email) đều là **dữ liệu giả**.

## Trợ lý AI Gemini

Sau khi đăng nhập, dùng nút **Trợ lý AI** ở góc dưới bên phải. Trợ lý trả lời câu hỏi chung và hướng dẫn sử dụng BlueMoon. Nội dung chat được gửi đến Google Gemini. Chỉ nhập thông tin phù hợp để chia sẻ với dịch vụ AI.

Để bật trên Docker Desktop, tạo khóa trong [Google AI Studio](https://aistudio.google.com/apikey) và lưu khóa ở một dòng trong `secrets/gemini_api_key`. Tệp nằm trong thư mục secrets đã được Git bỏ qua. Từ gốc repo, chạy trong PowerShell:

```powershell
if (-not (Test-Path .\secrets\gemini_api_key)) { New-Item -ItemType File .\secrets\gemini_api_key }
notepad .\secrets\gemini_api_key
```

Lưu khóa và đóng cửa sổ soạn thảo. Cấu hình Docker cục bộ `docker-compose.override.yml` cấp tệp riêng cho backend. Sau khi thêm hoặc đổi khóa, chạy:

```powershell
docker compose up -d --build
docker compose restart api
```

Mặc định dùng `gemini-3.5-flash-lite`. Đặt biến cấu hình `GEMINI_MODEL` trong `.env` nếu tài khoản của bạn dùng model Gemini khác. Khi triển khai ngoài Docker Desktop, cung cấp tệp khóa tại `/run/secrets/gemini_api_key` với quyền đọc cho tiến trình API.
