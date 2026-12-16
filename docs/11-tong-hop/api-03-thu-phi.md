# Tổng hợp API Thu phí

12 API thuộc hai router khoản thu–đợt thu và công nợ–phiếu thu. Quyền mặc định theo `backend/app/seed.py`.

| Phương thức | Đường dẫn | Chức năng | Vai trò mặc định |
| --- | --- | --- | --- |
| GET | `/api/v1/khoan-thu` | Danh mục khoản thu và bảng giá | `KE_TOAN` |
| POST | `/api/v1/khoan-thu` | Tạo khoản và bảng giá | `KE_TOAN` |
| PATCH | `/api/v1/khoan-thu/{khoan_thu_id}` | Sửa giá, bảng giá hoặc trạng thái | `KE_TOAN` |
| GET | `/api/v1/dot-thu` | Danh sách đợt thu | `KE_TOAN` |
| POST | `/api/v1/dot-thu` | Tạo đợt và sinh công nợ | `KE_TOAN` |
| GET | `/api/v1/dot-thu/{dot_thu_id}` | Chi tiết đợt và công nợ các hộ | `KE_TOAN` |
| POST | `/api/v1/dot-thu/{dot_thu_id}/khoa` | Khóa sổ | `KE_TOAN` |
| GET | `/api/v1/cong-no/ho-khau/{ho_khau_id}` | Tổng công nợ và các khoản tự nguyện của hộ | `KE_TOAN` |
| GET | `/api/v1/phieu-thu` | Danh sách phiếu có phân trang | `KE_TOAN` |
| POST | `/api/v1/phieu-thu` | Lập phiếu, hỗ trợ Idempotency-Key | `KE_TOAN` |
| GET | `/api/v1/phieu-thu/{phieu_thu_id}` | Chi tiết để xem hoặc in | `KE_TOAN` |
| POST | `/api/v1/phieu-thu/{phieu_thu_id}/huy` | Hủy phiếu và cập nhật lại công nợ | `KE_TOAN` |

Chi tiết tham số và hành vi nằm tại [ghi chú mục B](../doc-hieu/03-thu-phi.md#5-api-khoản-thu-đợt-thu-công-nợ-và-phiếu-thu).
