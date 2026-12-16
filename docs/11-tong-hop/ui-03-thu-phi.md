# Tổng hợp giao diện Thu phí

Tuyến `/thu-phi` vào `BillingPage.tsx`. Phần **Phương tiện & Chỉ số** thuộc phạm vi người phụ trách phương tiện và chỉ số.

| Màn hình | File dưới `frontend/src/features/billing/` | Chức năng |
| --- | --- | --- |
| Danh mục khoản thu | `FeesCatalogTab.tsx` | Hiển thị khoản thu, giá, số bậc và trạng thái sử dụng. |
| Tạo và sửa khoản thu | `FeesCatalogTab.tsx` | Nhập cấu hình, đơn vị, bảng giá và loại dịch vụ khi áp dụng. |
| Đợt thu và công nợ | `BillingCyclesTab.tsx` | Liệt kê đợt, xem công nợ, khóa sổ và chuyển sang thu tiền. |
| Tạo đợt thu | `BillingCyclesTab.tsx` | Chọn thời gian và các khoản thu đang sử dụng. |
| Thu tiền và tra cứu phiếu | `ReceiptsPaymentTab.tsx` | Tìm hộ, xem công nợ, thu đủ hoặc một phần, tra cứu phiếu. |
| Hủy phiếu | `ReceiptsPaymentTab.tsx` | Nhập lý do và xác nhận hủy phiếu hiệu lực. |
| Xem và in phiếu | `PrintableReceiptModal.tsx` | Xem chi tiết và mở hộp thoại in. |

[Prototype](../05-prototype/03-thu-phi/README.md) · [Test case giao diện](../08-kiem-thu/ui-testcases-03-thu-phi.md)
