# Slide thuyết trình – Phần 2: Dân cư (3 slide)

> Người trình bày: **Linh (Người 2)** · Thời lượng gợi ý: 3 phút · Có thể dán nội dung này vào PowerPoint / Google Slides.

---

## Slide 1 – Phân hệ Dân cư làm gì?

**Tiêu đề:** Quản lý Căn hộ – Hộ khẩu – Nhân khẩu

- 3 Use Case: **UC04** Quản lý hộ khẩu · **UC05** Quản lý nhân khẩu · **UC07** Tra cứu & lịch sử biến động
- Người dùng chính: **Tổ trưởng** (đầy đủ quyền) · Kế toán chỉ xem hộ khẩu, CCCD bị che
- 11 API · 4 bảng CSDL (CAN_HO, HO_KHAU, NHAN_KHAU, LICH_SU_HO_KHAU) · 6 màn hình

*Hình:* sơ đồ Use Case chi tiết (`docs/06-uml/use-case.md`, mục 2)

*Lời nói:* "Phần của em quản lý dữ liệu gốc của chung cư: căn hộ nào, ai ở, ai là chủ hộ. Phần thu phí của các bạn dựa vào dữ liệu này."

---

## Slide 2 – Luồng chính và quy tắc nghiệp vụ

**Tiêu đề:** Từ căn hộ trống đến hộ khẩu

```
Thêm căn hộ (TRONG) → Lập hộ khẩu + chủ hộ → căn hộ DANG_O
     → Thêm nhân khẩu → Đổi chủ hộ / Tách hộ → Lịch sử biến động
```

| Quy tắc | Ý nghĩa | Kiểm tra ở |
|---|---|---|
| BR01 | 1 căn hộ – tối đa 1 hộ hiệu lực | `rules.py` + index duy nhất trong CSDL |
| BR02 | Mỗi hộ đúng 1 chủ hộ | Use case đổi chủ hộ / tách hộ |
| BR05 | Không xóa nhân khẩu, chỉ đổi trạng thái | Không có API DELETE |
| NFR02 | CCCD mã hóa, che theo vai trò | AES-GCM + HMAC + 4 số cuối |

*Hình:* wireframe 01 và 03 (`docs/05-prototype/02-dan-cu/`)

---

## Slide 3 – Kiến trúc & kiểm thử

**Tiêu đề:** Hexagonal giúp test dễ

- Luồng code: Router (FastAPI) → Use case → Port ← Adapter (PostgreSQL); nối tại `bootstrap.py`
- Quy tắc nghiệp vụ viết bằng Python thuần → test không cần CSDL
- **Kết quả:** 6 test passed, 1 skipped (integration cần PostgreSQL) – 5,8 giây
- Tài liệu kiểm thử: 22 ca chức năng · 30 ca giao diện · 8 ca tích hợp
- Việc tiếp theo: chạy test integration với PostgreSQL, chạy 30 ca giao diện

*Hình:* sơ đồ tuần tự "Lập hộ khẩu" (`docs/09-design-pattern/hexagonal-architecture.md`)
