# Repository trong phân hệ Thu phí

Tầng ứng dụng khai báo hợp đồng trong `backend/app/modules/billing/application/ports.py`. Các adapter PostgreSQL hiện thực hợp đồng bằng SQLAlchemy và ánh xạ kết quả về đối tượng nghiệp vụ qua `mappers.py`. Use case giữ quyền điều phối giao dịch qua Unit of Work.

| Repository port | Adapter | Trách nhiệm |
| --- | --- | --- |
| `KhoanThuRepositoryPort` | `PostgresKhoanThuRepository` | Khoản thu và các bậc giá. |
| `DotThuRepositoryPort` | `PostgresDotThuRepository` | Đợt thu, khoản được chọn và giá áp dụng. |
| `CongNoRepositoryPort` | `PostgresCongNoRepository` | Công nợ, khóa dòng và cập nhật số đã nộp. |
| `PhieuThuRepositoryPort` | `PostgresPhieuThuRepository` | Phiếu, chi tiết và tra cứu khóa idempotency. |
| `VehicleRepositoryPort` | `PostgresVehicleRepository` | Phương tiện để tính phí. |
| `MeterReadingRepositoryPort` | `PostgresMeterReadingRepository` | Chỉ số dịch vụ theo kỳ. |

Tổng cộng **6 repository** trong billing của repo tham khảo. Bốn repository đầu thuộc lõi Thu phí của Người 3. Hai repository cuối cung cấp dữ liệu đầu vào. `PostgresHouseholdContextQuery` là adapter tra cứu hộ và căn hộ qua `HouseholdContextQueryPort`.

Ví dụ từ `PaymentReceiptService`:

```python
locked_rows = self._cong_no.list_by_household_for_update(ho_khau_id)
```

Repository triển khai truy vấn `with_for_update(of=CongNoHoKhauORM)`. Sau khi nhận các công nợ đã khóa, use case tính phân bổ và cập nhật chúng trong cùng giao dịch. Tách hợp đồng khỏi SQL giúp kiểm thử luồng nghiệp vụ với một repository giả mà không cần gọi PostgreSQL ở mọi test đơn vị.
