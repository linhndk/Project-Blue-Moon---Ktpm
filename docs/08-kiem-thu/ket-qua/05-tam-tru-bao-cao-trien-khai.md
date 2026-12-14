# Kết quả chạy kiểm thử – Phần 5: Tạm trú/vắng, Báo cáo, Nhắc nợ & Triển khai

> Người phụ trách: **Đỗ Tuấn Anh (Người 5)** · Ngày lập: **14/12/2026**
> Mã nguồn đối chiếu: repo tham khảo `oneshot1080/BlueMoon-FMS`, commit `958ef52`

## 1. Tổng hợp trạng thái kiểm thử

| Loại | File test case | Số ca | Đã chạy | Đạt | Lỗi | Chưa chạy |
|---|---|---|---|---|---|---|
| Chức năng | `functional-testcases-05-tam-tru-bao-cao-trien-khai.md` | 14 | 0 | – | – | 14 |
| Giao diện | `ui-testcases-05-tam-tru-bao-cao-trien-khai.md` | 16 | 0 | – | – | 16 |
| Tích hợp | `integration-testcases-05-tam-tru-bao-cao-trien-khai.md` | 4 | 0 | – | – | 4 |
| **Tổng** | | **34** | **0** | **–** | **–** | **34** |

## 2. Lý do chưa thực thi toàn bộ trên repo nhóm
- Repo nhóm hiện chưa gộp đầy đủ phần mã nguồn của Người 3 (Thu phí) và Người 4 (Phương tiện, Chỉ số, Import Excel, Unit Test `test_reporting_and_excel_imports.py`) vào `main`, nên `backend/app/main.py` chưa khởi động được API và `frontend/` chưa build được giao diện hoàn chỉnh.
- `backend/tests/integration/test_sprint4_e2e.py` yêu cầu PostgreSQL 16 thật qua biến `BLUEMOON_INTEGRATION_DB_URL` cùng toàn bộ module của 5 thành viên.

## 3. Lệnh kiểm thử sẽ chạy sau khi gộp đủ 5 phần

```bash
# 1. Unit test phần tạm trú/vắng, thống kê dân cư & outbox/export
cd backend
uv run pytest tests/unit/test_residence_sprint2.py tests/unit/test_reporting_and_excel_imports.py -v

# 2. Integration test luồng Sprint 4 (cần PostgreSQL 16 thật)
BLUEMOON_INTEGRATION_DB_URL=postgresql+psycopg://postgres:postgres@127.0.0.1:55432/bluemoon_test \
  uv run pytest tests/integration/test_sprint4_e2e.py -v

# 3. Kiểm tra stack Docker 8 container và thực hiện 16 ca UI trên http://127.0.0.1/
./scripts/init_dev_secrets.sh ./secrets
docker compose up -d --build
docker compose ps
```

*(Sau khi chạy xong sẽ điền kết quả thực tế và ảnh chụp vào bảng này và vào `ui-testcases-05-tam-tru-bao-cao-trien-khai.md`.)*
