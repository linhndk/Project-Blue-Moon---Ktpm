# Strategy trong cách tính phí

`BillingCycleService._compute_mandatory_fee()` chọn cách tính qua `FeeType.cach_tinh`. Các thuật toán trong `domain/calculator.py` là hàm riêng. Mã hiện dùng lựa chọn bằng nhánh điều kiện và có một mục đích như Strategy ở mức tách thuật toán.

| Cách tính | Thực thi | Đầu vào chính |
| --- | --- | --- |
| `THEO_M2` | `calculate_by_area` | Diện tích và đơn giá mỗi m². |
| `THEO_XE` | `calculate_by_vehicles` | Số xe mỗi loại và bảng giá. |
| `THEO_CHI_SO` | `calculate_by_meter` | Chỉ số cũ và mới, bảng bậc, đơn giá phẳng hoặc gói. |
| `CO_DINH` | Trả `don_gia_mac_dinh` trong lớp ứng dụng | Đơn giá đã cấu hình. |

Khoản tự nguyện được nhập khi thu tiền. Luồng tạo công nợ chỉ tính khoản bắt buộc. Ví dụ, với 15 m³ và bảng giá 10 m³ đầu ở 6.000 đồng, phần vượt ở 8.000 đồng, hàm trả 100.000 đồng.

```python
calculate_by_meter(
    chi_so_cu=120,
    chi_so_moi=135,
    don_gia_mac_dinh=0,
    tiers=[PriceTier(None, 0, 10, 6000), PriceTier(None, 10, None, 8000)],
)
```

```mermaid
flowchart LR
    A["Tạo công nợ bắt buộc"] --> B{"cach_tinh"}
    B -- THEO_M2 --> C["Theo diện tích"]
    B -- THEO_XE --> D["Theo số xe"]
    B -- THEO_CHI_SO --> E["Theo chỉ số, bậc hoặc gói"]
    B -- CO_DINH --> F["Đơn giá mặc định"]
    C --> G["Số tiền phải nộp"]
    D --> G
    E --> G
    F --> G
```
