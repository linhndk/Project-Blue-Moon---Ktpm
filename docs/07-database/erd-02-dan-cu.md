# ERD – Bảng phần Dân cư

> Người viết: **Linh (Người 2)** · Nguồn: `backend/app/modules/residence/adapters/outbound/models.py` (SQLAlchemy) và migration Alembic.
> ERD toàn hệ thống có 19 bảng (Người phụ trách CSDL tổng hợp); mục này mô tả 4 bảng thuộc phần Dân cư.

```mermaid
erDiagram
    CAN_HO ||--o{ HO_KHAU : "có (tối đa 1 hộ HIEU_LUC)"
    HO_KHAU ||--|{ NHAN_KHAU : "gồm"
    HO_KHAU |o--|| NHAN_KHAU : "chu_ho_id (chủ hộ)"
    HO_KHAU ||--o{ LICH_SU_HO_KHAU : "ghi biến động"
    TAI_KHOAN ||--o{ LICH_SU_HO_KHAU : "người thực hiện"

    CAN_HO {
        int id PK
        varchar ma_can_ho UK
        smallint tang
        numeric dien_tich_m2
        varchar trang_thai
    }
    HO_KHAU {
        int id PK
        varchar ma_ho_khau UK
        int can_ho_id FK
        int chu_ho_id FK
        date ngay_lap
        varchar trang_thai
        varchar ghi_chu
    }
    NHAN_KHAU {
        int id PK
        int ho_khau_id FK
        varchar ho_ten
        date ngay_sinh
        varchar gioi_tinh
        text so_cccd_enc
        char so_cccd_hmac
        char so_cccd_last4
        varchar quan_he_chu_ho
        varchar email_lien_he
        varchar trang_thai
    }
    LICH_SU_HO_KHAU {
        int id PK
        int ho_khau_id FK
        varchar loai_bien_dong
        text noi_dung
        uuid nguoi_thuc_hien_id FK
        timestamptz thoi_diem
    }
    TAI_KHOAN {
        uuid id PK
    }
```

## 1. `CAN_HO` – Căn hộ

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK, tự tăng | |
| `ma_can_ho` | VARCHAR(20) | UNIQUE, NOT NULL | Mã căn hộ, ví dụ A-1205 |
| `tang` | SMALLINT | NOT NULL, `> 0` | Tầng |
| `dien_tich_m2` | NUMERIC(6,2) | NOT NULL, `> 0` | Diện tích, dùng tính phí dịch vụ theo m² |
| `trang_thai` | VARCHAR(15) | `DANG_O` / `TRONG`, mặc định `TRONG` | Tự chuyển `DANG_O` khi lập hộ / tách hộ vào |

## 2. `HO_KHAU` – Hộ khẩu

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK | |
| `ma_ho_khau` | VARCHAR(30) | UNIQUE | `HK-<mã căn hộ>` hoặc `HK-<mã căn hộ>-<n>` |
| `can_ho_id` | INTEGER | FK → `CAN_HO.id`, ON DELETE RESTRICT | Căn hộ của hộ |
| `chu_ho_id` | INTEGER | FK → `NHAN_KHAU.id`, **DEFERRABLE INITIALLY DEFERRED** | Chủ hộ (BR02); kiểm tra khi commit vì hộ và chủ hộ tạo cùng lúc |
| `ngay_lap` | DATE | NOT NULL | Ngày lập hộ |
| `trang_thai` | VARCHAR(15) | `HIEU_LUC` / `DA_DONG` | |
| `ghi_chu` | VARCHAR(255) | NULL được | |

**Index duy nhất có điều kiện** `uq_ho_khau_can_ho_hieu_luc (can_ho_id) WHERE trang_thai = 'HIEU_LUC'` → CSDL bảo đảm **BR01**: mỗi căn hộ tối đa 1 hộ hiệu lực.

## 3. `NHAN_KHAU` – Nhân khẩu

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK | |
| `ho_khau_id` | INTEGER | FK → `HO_KHAU.id`, RESTRICT | Hộ mà nhân khẩu thuộc về |
| `ho_ten` | VARCHAR(100) | NOT NULL | |
| `ngay_sinh` | DATE | NOT NULL | |
| `gioi_tinh` | VARCHAR(10) | `NAM` / `NU` / `KHAC` | |
| `so_cccd_enc` | TEXT | NULL được | CCCD **mã hóa AES-GCM** (dạng `v1:...`) |
| `so_cccd_hmac` | CHAR(64) | NULL được | Băm HMAC của CCCD để kiểm tra trùng mà không cần giải mã |
| `so_cccd_last4` | CHAR(4) | NULL được, có index | 4 số cuối để tìm kiếm và hiển thị che `********1234` |
| `quan_he_chu_ho` | VARCHAR(40) | NULL được | Chủ hộ, Vợ, Chồng, Con… |
| `email_lien_he` | VARCHAR(255) | NULL được | Email nhận nhắc nợ |
| `trang_thai` | VARCHAR(20) | `THUONG_TRU` / `TAM_TRU` / `TAM_VANG` / `DA_CHUYEN_DI` / `DA_MAT` | BR05: không xóa, chỉ đổi trạng thái |

**Index duy nhất có điều kiện** `uq_nhan_khau_cccd_hmac_active (so_cccd_hmac) WHERE so_cccd_hmac IS NOT NULL AND trang_thai IN ('THUONG_TRU','TAM_TRU')` → một CCCD chỉ thuộc một người đang cư trú; người đã chuyển đi không chặn việc đăng ký lại.

## 4. `LICH_SU_HO_KHAU` – Lịch sử biến động hộ

| Cột | Kiểu | Ràng buộc | Ý nghĩa |
|---|---|---|---|
| `id` | INTEGER | PK | |
| `ho_khau_id` | INTEGER | FK → `HO_KHAU.id` | |
| `loai_bien_dong` | VARCHAR(30) | `LAP_MOI` / `TACH_HO` / `DOI_CHU_HO` / `DONG_HO` | |
| `noi_dung` | TEXT | NOT NULL | Mô tả, ví dụ lý do đổi chủ hộ |
| `nguoi_thuc_hien_id` | UUID | FK → `TAI_KHOAN.id` | Tài khoản thực hiện |
| `thoi_diem` | TIMESTAMPTZ | mặc định `now()` | |

## 5. Nhận xét thiết kế
- Mọi khóa ngoại `ON DELETE RESTRICT` + không có API xóa → dữ liệu dân cư không bao giờ bị xóa vật lý.
- Quy tắc nghiệp vụ được giữ ở **2 lớp**: code (`rules.py`) báo lỗi dễ hiểu; CSDL (CHECK, index có điều kiện) chặn lần cuối nếu code có sai sót.
- CCCD lưu thành 3 cột (mã hóa, băm, 4 số cuối) để vừa bảo mật (NFR02) vừa tra cứu được (UC07).
