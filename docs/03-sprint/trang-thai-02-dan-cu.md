# Trạng thái Sprint – Phần Dân cư

> Người cập nhật: **Linh (Người 2)** · Theo kế hoạch D03 (Sprint 1: T5–T6, Sprint 2: T7–T8). Trạng thái lấy theo mã nguồn và test có trong repo tham khảo (commit `958ef52`).

## Sprint 1 – Xác thực, phân quyền, Hộ khẩu

| PBI | Task | SP | Trạng thái | Bằng chứng |
|---|---|---|---|---|
| PBI-04 | Thêm / xem căn hộ | 2 | ✅ Done | `POST/GET /can-ho`; modal "Thêm căn hộ mới" |
| PBI-04 | Lập hộ khẩu kèm chủ hộ (1 transaction, BR01) | 3 | ✅ Done | `POST /ho-khau`; `test_household_code_and_split_rule`, `test_sprint1_e2e` |
| PBI-04 | Đổi chủ hộ, tách hộ, lịch sử biến động | 3 | ✅ Done | `POST /ho-khau/{id}/doi-chu-ho`, `/tach-ho`; tab Lịch sử biến động |
| — | Phân quyền Casbin cho API dân cư | – | ✅ Done | `seed.py`; ADMIN → 403 trong `test_sprint1_e2e` |

## Sprint 2 – Nhân khẩu, Tạm trú / vắng, Import

| PBI | Task | SP | Trạng thái | Bằng chứng |
|---|---|---|---|---|
| PBI-05 | Thêm / sửa nhân khẩu, mã hóa CCCD | 3 | ✅ Done | `POST/PATCH /nhan-khau`; `test_resident_validation_and_br05_rules` |
| PBI-05 | Chuyển đi / khai tử (BR05) | 2 | ✅ Done | Chặn chủ hộ trong `ensure_resident_status_transition_allowed` |
| PBI-07 | Tra cứu nhân khẩu (tên, 4 số cuối CCCD, căn hộ, mã hộ) | 3 | ✅ Done | `GET /nhan-khau?q=`; tab "Tra cứu Nhân khẩu" |

## Việc còn lại / đề xuất
| # | Việc | Ưu tiên |
|---|---|---|
| 1 | Chạy test integration với PostgreSQL và ghi kết quả | Cao |
| 2 | Chạy 30 UI test case trên giao diện | Cao |
| 3 | Bổ sung test integration đổi chủ hộ, tách hộ (IT-DC-06..08) | Trung bình |
| 4 | Lọc người đã chuyển đi khỏi ô "Chủ hộ mới" trên giao diện | Thấp |

**Burndown phần Dân cư:** Sprint 1 xong 8/8 SP · Sprint 2 xong 8/8 SP (theo repo tham khảo).
