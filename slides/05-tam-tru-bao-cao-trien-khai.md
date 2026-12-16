# Slide thuyết trình – Phần 5: Tạm trú/vắng, Báo cáo & Triển khai (3 slide)

> Người trình bày: **Đỗ Tuấn Anh (Người 5)** · Thời lượng gợi ý: 3 phút · Nội dung bám sát 32 file mã nguồn, tài liệu `D01` và bộ checklist Phần 5 (dùng để ghép vào `slides/BlueMoon.pptx`).

---

## Slide 1 – Phạm vi & Chức năng phần Tạm trú/vắng, Báo cáo, Dashboard

**Tiêu đề:** Tạm trú/Tạm vắng – Thống kê – Báo cáo – Nhắc nợ Outbox

- **5 Use Case:** `UC06` Tạm trú/Tạm vắng · `UC15` Thống kê dân cư · `UC13` Nhắc nợ tự động · `UC14` Thống kê thu phí · `UC16` Xuất báo cáo Excel/PDF
- **10 API & 2 bảng CSDL chính:** `TAM_TRU_TAM_VANG` (liên kết `NHAN_KHAU`, tự khôi phục `THUONG_TRU` khi đóng `TAM_VANG`), `LICH_SU_NHAC_NO`
- **Giao diện:**
  - `TempResidencePage.tsx`: lọc theo loại, trạng thái, cảnh báo sắp hết hạn `≤ 7` ngày, gia hạn/kết thúc nhanh
  - `DashboardPage.tsx`: tự biến đổi KPI & bảng theo vai trò (`ADMIN`, `TO_TRUONG`, `KE_TOAN`)

*Hình:* Wireframe `01-tam-tru-tam-vang.svg`, `03-dashboard-to-truong.svg`, `04-dashboard-ke-toan.svg` (`docs/05-prototype/05-tam-tru-bao-cao-trien-khai/`)

---

## Slide 2 – Thiết kế Outbox Nhắc nợ & Hạ tầng Triển khai (8 Container)

**Tiêu đề:** Nhắc nợ an toàn (Observer/Outbox) & Giám sát LGTM trên Docker

- **Outbox nhắc nợ (`BR08`):** kiểm tra đợt chưa `DA_KHOA`, ghi `LICH_SU_NHAC_NO` + audit trong **cùng 1 ACID transaction** → `BackgroundTasks` gửi qua SMTP (`aiosmtplib`) giới hạn **≤ 300 thư/24h** và **2 thư/giây**
- **Xuất báo cáo an toàn:** Excel (`openpyxl`) khử công thức `= + - @` chống CWE-1236, PDF (`ReportLab`), báo cáo dân cư che `********1234`
- **Triển khai 8 container (`docker-compose.yml`, tổng ~2,6 GB RAM):**
  - `bluemoon_nginx` (mạng `edge_net`, TLS/rate-limit) → `bluemoon_api` (`read_only`, Docker Secrets) → `bluemoon_db` (`data_net` cô lập)
  - LGTM Stack: `loki` (30 ngày) + `promtail`, `prometheus` (15 ngày) + `postgres_exporter`, `grafana` (`/grafana/` + cảnh báo Discord)
  - Backup `02:00` hằng ngày (`pg_dump | gzip | age`, giữ 30 bản) & kiểm thử phục hồi `restore_db.sh`

*Hình:* Sơ đồ `docs/06-uml/deployment.md` & `docs/09-design-pattern/observer-outbox.md`

---

## Slide 3 – Kiểm thử & Tổng kết phần 5

**Tiêu đề:** Kiểm thử liên thông Sprint 4 & Bài học rút ra

- **Kiểm thử tự động liên quan trong mã nguồn:**
  - Unit test: `test_temp_residence_rules_and_demographics`, `test_outbox_reminder_policy_and_email_template`, `test_excel_and_pdf_exporters`
  - Integration E2E: `test_sprint4_e2e.py` đi qua đủ 6 bước (Xe → Chỉ số → Tính phí → Tồn đầu kỳ → Outbox nhắc nợ → Thống kê & Xuất Excel/PDF + chặn SoD 403)
- **Tài liệu kiểm thử đã lập:** **14** ca chức năng · **16** ca giao diện · **4** ca tích hợp (`docs/08-kiem-thu/`)
- **Giá trị mang lại:** tách biệt gửi email nặng khỏi transaction chính, cô lập hoàn toàn dữ liệu nhạy cảm (`data_net` + `age` + Docker Secrets) và giám sát thời gian thực với chi phí tối giản.
