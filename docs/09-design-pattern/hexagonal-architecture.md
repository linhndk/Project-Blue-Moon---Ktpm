# Kiến trúc Hexagonal (Ports & Adapters) – thay cho MVC

> Người viết: **Linh (Người 2)** · Nguồn: mã nguồn `backend/app/`, tài liệu D05, hình kiến trúc trong D02.
> Trong checklist, mục "MVC Architecture" được đổi thành mục này vì dự án **không dùng MVC** mà dùng **Modular Hexagonal Monolith**.

## 1. Ý tưởng chính

Lõi nghiệp vụ nằm ở trung tâm, không biết mình được gọi từ web, CLI hay test, và không biết dữ liệu nằm trong PostgreSQL hay ở đâu. Mọi thứ bên ngoài giao tiếp với lõi qua **cổng (Port)** = interface; phần cài đặt cụ thể là **bộ chuyển (Adapter)**.

```mermaid
flowchart LR
    subgraph IN["Inbound adapters (bên gọi vào)"]
        R["FastAPI router<br/>apartments_households_router.py"]
        T["pytest"]
    end
    subgraph CORE["Lõi"]
        direction TB
        UC["Application – use case<br/>apartments_households.py"]
        P["Ports – interface<br/>ports.py"]
        D["Domain – entity + rule<br/>entities.py, rules.py"]
        UC --> D
        UC --> P
    end
    subgraph OUT["Outbound adapters (bên bị gọi)"]
        PG["PostgresHoKhauRepository<br/>apt_household_repos.py"]
        CR["AES-GCM + HMAC<br/>mã hóa CCCD"]
        AU["PostgresAuditAdapter"]
    end
    R --> UC
    T --> D
    PG -. "cài đặt (implements)" .-> P
    CR -. "cài đặt" .-> P
    AU -. "cài đặt" .-> P
    BOOT["bootstrap.py<br/>Composition Root"] -. "nối Port ↔ Adapter" .-> UC
```

## 2. Ba lớp trong mỗi module (ví dụ module `residence`)

| Lớp | Thư mục | Chứa gì | Được phép import |
|---|---|---|---|
| **Domain** | `domain/` | Entity (`Household`, `Resident`…) và quy tắc nghiệp vụ (`rules.py`: BR01, BR02, BR05, CCCD) | Chỉ thư viện chuẩn Python + `shared/domain` |
| **Application** | `application/` | Use case (`ApartmentHouseholdService`, `ResidentService`) + Port (`ports.py`) | Domain |
| **Adapters** | `adapters/inbound/` (router, schemas) · `adapters/outbound/` (ORM, repository) | Code dính framework: FastAPI, Pydantic, SQLAlchemy | Application, Domain, framework |

## 3. Quy tắc phụ thuộc (Dependency Rule)

Mũi tên phụ thuộc **chỉ hướng vào trong**: Adapter → Application → Domain. Lõi không bao giờ import adapter.

Quy tắc này được **kiểm tra tự động** bởi `tests/unit/test_architecture_boundaries.py` (dùng `scripts/check_architecture.py` phân tích mã nguồn). Ví dụ `test_ports_cannot_import_adapters_or_frameworks`: nếu `ports.py` import một adapter thì báo lỗi `PORT_INWARD_ONLY`. Kiểm tra nhanh ở module dân cư: `domain/rules.py` chỉ import `re`, `collections.abc`, `datetime`…, không có `fastapi` hay `sqlalchemy`.

## 4. Ví dụ đi hết một luồng: "Lập hộ khẩu mới" (`POST /api/v1/ho-khau`)

**① Inbound adapter** – `adapters/inbound/apartments_households_router.py`: nhận HTTP, kiểm tra quyền, chuyển dữ liệu cho use case.
```python
@router.post("/ho-khau", response_model=HoKhauSummaryDTO, status_code=status.HTTP_201_CREATED)
def create_household(payload: CreateHoKhauRequest, request: Request,
                     current_user: AuthenticatedUser = Depends(require_permission)):
    uc = build_residence_use_cases(request)          # lấy use case từ container
    hk, apt, chu_ho = uc.create_household(actor_id=current_user.id, can_ho_id=payload.can_ho_id, ...)
```

**② Application (use case)** – `application/apartments_households.py`: điều phối nghiệp vụ, chỉ gọi **Port**.
```python
with self._uow:                                            # 1 transaction
    apt = self._can_ho.get_by_id(can_ho_id)                # Port CanHoRepositoryPort
    if self._ho_khau.get_active_by_apartment(can_ho_id):   # Port HoKhauRepositoryPort
        raise ConflictError(f"Căn hộ {apt.ma_can_ho} đã có hộ khẩu đang hiệu lực (BR01).")
    cleaned = validate_cccd_format(chu_ho_cccd)            # Domain rule
    enc_cccd, hmac_cccd, last4 = self._crypto.encrypt(cleaned)  # Port mã hóa
```

**③ Port** – `application/ports.py`: chỉ khai báo, không cài đặt.
```python
class HoKhauRepositoryPort(ABC):
    @abstractmethod
    def get_active_by_apartment(self, can_ho_id: int) -> Household | None: ...
```

**④ Outbound adapter** – `adapters/outbound/apt_household_repos.py`: cài đặt Port bằng SQLAlchemy.
```python
class PostgresHoKhauRepository(HoKhauRepositoryPort):
    def __init__(self, uow: SQLAlchemyUnitOfWork) -> None:
        self._uow = uow
```

**⑤ Composition Root** – `app/bootstrap.py`: nơi **duy nhất** biết Port nào dùng Adapter nào.
```python
def build_residence_use_cases(self) -> ResidenceUseCases:
    uow = self.create_uow()
    return ResidenceUseCases(uow=uow,
        can_ho_repo=PostgresCanHoRepository(uow),
        ho_khau_repo=PostgresHoKhauRepository(uow), ...)
```

```mermaid
sequenceDiagram
    actor TT as Tổ trưởng
    participant R as Router (inbound)
    participant UC as ApartmentHouseholdService
    participant D as rules.py (domain)
    participant P as HoKhauRepositoryPort
    participant PG as PostgresHoKhauRepository
    participant DB as PostgreSQL
    TT->>R: POST /api/v1/ho-khau
    R->>R: require_permission (Casbin)
    R->>UC: create_household(...)
    UC->>P: get_active_by_apartment(can_ho_id)
    P->>PG: (cài đặt thật)
    PG->>DB: SELECT ... FROM HO_KHAU
    DB-->>UC: None (căn hộ trống)
    UC->>D: validate_cccd_format, generate_household_code
    UC->>PG: lưu HO_KHAU, NHAN_KHAU, LICH_SU_HO_KHAU (1 transaction)
    UC-->>R: Household, Apartment, Resident
    R-->>TT: 201 Created + HK-A101
```

## 5. So sánh với MVC

| Tiêu chí | MVC (Model – View – Controller) | Hexagonal (dự án này) |
|---|---|---|
| Cách chia | Theo vai trò kỹ thuật: dữ liệu / giao diện / điều khiển | Lõi nghiệp vụ ở giữa, mọi thứ bên ngoài là adapter |
| Quy tắc nghiệp vụ nằm ở | Thường lẫn trong Model (gắn ORM) hoặc Controller | `domain/rules.py`, Python thuần |
| Phụ thuộc CSDL | Model kế thừa ORM → nghiệp vụ dính CSDL | Lõi chỉ biết Port; CSDL là một adapter |
| Kiểm thử | Thường cần CSDL / server | Test domain chạy ngay (6 test unit chạy 5,8 giây, không cần PostgreSQL) |
| Đổi công nghệ | Sửa nhiều nơi | Viết adapter mới, sửa `bootstrap.py` |
| Độ phức tạp | Đơn giản, ít file | Nhiều file, nhiều tầng hơn |
| Phù hợp | App nhỏ, CRUD đơn giản | Nghiệp vụ nhiều quy tắc (BR01–BR08), cần test kỹ |

**"View" ở đâu?** Giao diện là ứng dụng React riêng (`frontend/`), gọi backend qua REST API, nên với backend thì giao diện chỉ là **một client bên ngoài**, đứng sau inbound adapter.

## 6. Các mẫu thiết kế đi kèm

- **Repository**: `ports.py` (interface) + `*_repos.py` (cài đặt).
- **Unit of Work**: `with self._uow:` gom nhiều thao tác vào 1 transaction (lập hộ = tạo hộ + chủ hộ + lịch sử).
- **Dependency Injection / Composition Root**: `bootstrap.py` tạo đối tượng và truyền vào use case.
- **Facade**: `ResidenceUseCases` gom các service để router chỉ gọi một đối tượng.

## 7. Kết luận

Nhóm giữ kiến trúc Hexagonal vì nghiệp vụ dân cư và thu phí có nhiều quy tắc cần kiểm thử độc lập, cần bảo vệ dữ liệu nhạy cảm (CCCD) ở adapter, và muốn đổi hạ tầng (CSDL, email) mà không đụng vào nghiệp vụ. Cái giá phải trả là nhiều file và nhiều tầng hơn MVC.
