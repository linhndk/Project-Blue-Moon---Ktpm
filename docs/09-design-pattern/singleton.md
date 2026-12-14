# Design Pattern: Singleton – một thực thể dùng chung cho cả tiến trình

> Người thực hiện: **Nguyễn Văn Lưu (Người 1) – Nền tảng, Đăng nhập & Phân quyền** · Nguồn: `backend/app/bootstrap.py`, `backend/app/config/settings.py`, `backend/app/main.py`, `backend/app/shared/adapters/persistence/database.py`, `backend/app/modules/identity/adapters/outbound/casbin_service.py`, `backend/app/modules/identity/adapters/inbound/dependencies.py`.
> Kiến trúc tổng thể (Hexagonal) ở file [hexagonal-architecture.md](hexagonal-architecture.md); file này chỉ nói về **một mẫu thiết kế cụ thể** dùng trong phần nền tảng.

## 1. Singleton là gì

**Singleton** (GoF – nhóm Creational) bảo đảm một lớp **chỉ có đúng một thực thể** trong phạm vi một tiến trình, và mọi nơi muốn dùng đều lấy đúng thực thể đó.

Vấn đề nó giải quyết: có những tài nguyên rất đắt hoặc phải "duy nhất" thì hệ thống mới đúng — connection pool tới PostgreSQL, cấu hình đọc từ `.env`, bộ máy phân quyền đã nạp policy trong RAM. Nếu mỗi request lại tạo mới những thứ này thì hệ thống vừa chậm vừa sai (mỗi bản sao giữ một góc nhìn khác nhau về cấu hình/quyền).

Cách hiện thực phổ biến trong Python:

| Cách | Đặc điểm |
|---|---|
| Biến cấp module (`settings = Settings()`) | Đơn giản nhất, chạy khi module được import lần đầu |
| Gắn vào đối tượng sống lâu (`app.state.container`) | Phạm vi rõ ràng: sống cùng ứng dụng, không ảnh hưởng tiến trình khác |
| `@lru_cache` trên hàm `get_settings()` | Tạo trễ ở lần gọi đầu, sau đó trả lại instance đã nhớ |
| `__new__` / `_instance` trong lớp | Kiểu Singleton "kinh điển", ít dùng trong dự án này |

## 2. Singleton xuất hiện ở đâu trong BlueMoon-FMS

| # | Thành phần | Cơ chế Singleton | Vì sao |
|---|---|---|---|
| 1 | `Settings` (cấu hình) | Biến cấp module `settings = Settings()` trong `main.py` | Đọc `.env` một lần; mọi nơi dùng chung một cấu hình |
| 2 | `AppContainer` (Composition Root) | `get_container()` tạo một lần rồi gắn vào `request.app.state.container` | Nối Port ↔ Adapter đắt; phải dùng lại, không tạo lại mỗi request |
| 3 | SQLAlchemy `Engine` + `sessionmaker` | Tạo trong `build_container()`, dùng chung cả tiến trình | Một connection pool duy nhất cho cả API |
| 4 | `CasbinPolicyEngine` | Một `Enforcer` trong RAM + cờ `_last_marker` | Policy nạp một lần, chỉ nạp lại khi bảng `CASBIN_RULE` thay đổi |
| 5 | `DockerSecretProvider` | Cache nội bộ `self._cache` | Đọc file secret trên đĩa một lần cho mỗi khóa |
| – | `SQLAlchemyUnitOfWork`, `AuthSession` | **Không** phải Singleton | Trạng thái theo từng request / từng người dùng, phải tạo mới |

## 3. Trích đoạn mã thật

### 3.1 Cấu hình: một `Settings` cho cả tiến trình

`backend/app/config/settings.py`:

```python
class Settings(BaseSettings):
    """Non-sensitive runtime configuration; secrets come from Docker Secrets (/run/secrets/*)."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    app_name: str = "BlueMoon-FMS"
    ...
    session_idle_timeout_minutes: int = 30
    session_absolute_hours: int = 12
    login_max_failed_attempts: int = 5
    login_lockout_minutes: int = 15

    def build_database_url(self, db_password: str) -> str:
        return (
            f"postgresql+psycopg://{self.postgres_user}:{db_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )
```

`backend/app/main.py` — tạo **một lần duy nhất** ở cấp module:

```python
settings = Settings()

_is_prod = settings.app_env.lower() == "production"

app = FastAPI(
    title="BlueMoon-FMS API",
    version="0.2.0",
    docs_url=None if _is_prod else "/api/docs",
    ...
)
```

`settings` được dùng lại cho cấu hình Swagger (`docs_url`), cho healthcheck (`{"service": settings.app_name}`) và cho các handler lỗi.

**Lưu ý trung thực:** mã nguồn **không** dùng `@lru_cache` và **không** có hàm `get_settings()`. Singleton ở đây là biến cấp module — cùng mục đích, cách viết đơn giản hơn. Các tiến trình khác (`alembic/env.py`, `app/seed.py`) tự tạo `Settings()` riêng của mình, đúng như mong đợi vì chúng là tiến trình độc lập.

### 3.2 Container: Composition Root gắn vào `app.state`

`backend/app/bootstrap.py`:

```python
def build_container(
    *,
    settings: Settings | None = None,
    database_url: str | None = None,
) -> AppContainer:
    cfg = settings or Settings()
    secrets = DockerSecretProvider(cfg.secrets_dir)
    resolved_db_url = database_url or cfg.build_database_url(secrets.get_secret("db_password"))
    engine = create_db_engine(resolved_db_url)
    session_factory = create_db_session_factory(engine=engine)
    cccd_crypto = AesHmacCccdCrypto(
        enc_key_b64=secrets.get_secret("cccd_enc_key"),
        hmac_key_b64=secrets.get_secret("cccd_hmac_key"),
    )
    token_service = PyJwtTokenService(secret=secrets.get_secret("jwt_secret"))
    policy_engine = CasbinPolicyEngine(engine=engine, model_path=cfg.casbin_model_path)
    return AppContainer(
        settings=cfg,
        engine=engine,
        session_factory=session_factory,
        secrets=secrets,
        cccd_crypto=cccd_crypto,
        password_hasher=Argon2PasswordHasher(),
        token_service=token_service,
        policy_engine=policy_engine,
    )
```

`backend/app/modules/identity/adapters/inbound/dependencies.py` — "singleton theo ứng dụng", tạo trễ:

```python
def get_container(request: Request):
    container = getattr(request.app.state, "container", None)
    if container is None:
        from app.bootstrap import build_container

        container = build_container()
        request.app.state.container = container
    return container
```

Mọi router dùng lại đúng container này: `get_container(request).build_identity_use_cases()`, `.session_factory`, `.policy_engine`…

### 3.3 Engine và session factory: một pool cho cả API

`backend/app/shared/adapters/persistence/database.py`:

```python
def create_db_engine(database_url: str) -> Engine:
    connect_args = {"check_same_thread": False} if database_url.startswith("sqlite") else {}
    if database_url.startswith("sqlite"):
        return create_engine(database_url, connect_args=connect_args)
    return create_engine(database_url, pool_pre_ping=True, pool_size=10, max_overflow=10)


def create_db_session_factory(
    database_url: str | None = None, *, engine: Engine | None = None
) -> sessionmaker[Session]:
    target_engine = engine or create_db_engine(database_url or "")
    return sessionmaker(
        bind=target_engine, autoflush=False, autocommit=False, expire_on_commit=False
    )
```

`Engine` là Singleton, còn **`Session` không phải**: mỗi đơn vị công việc mở một session riêng từ `session_factory`

```python
class SQLAlchemyUnitOfWork(UnitOfWorkPort):
    def __enter__(self) -> "SQLAlchemyUnitOfWork":
        self.session = self._session_factory()
        return self
```

Nhờ vậy dữ liệu và nhật ký kiểm toán commit cùng một giao dịch, và hai request không bao giờ dùng chung một session (thread-safety).

### 3.4 Casbin: một Enforcer, nạp lại khi bảng policy đổi

`backend/app/modules/identity/adapters/outbound/casbin_service.py`:

```python
class CasbinPolicyEngine(PolicyEnginePort):
    """Thread-safe / multi-worker synchronized PyCasbin engine backed by CASBIN_RULE."""

    def __init__(self, *, engine: Engine, model_path: str) -> None:
        self._engine = engine
        self._adapter = casbin_sqlalchemy_adapter.Adapter(
            engine, db_class=CasbinRuleORM, create_all_models=False
        )
        self._enforcer = casbin.Enforcer(model_path, self._adapter)
        self._last_marker: tuple[int, int] = (-1, -1)
        self._refresh_if_changed()

    def _current_marker(self) -> tuple[int, int]:
        with Session(self._engine) as s:
            row = s.execute(
                select(func.coalesce(func.max(CasbinRuleORM.id), 0), func.count(CasbinRuleORM.id))
            ).one()
            return int(row[0]), int(row[1])

    def _refresh_if_changed(self) -> None:
        marker = self._current_marker()
        if marker != self._last_marker:
            self._enforcer.load_policy()
            self._last_marker = marker
```

Đây là biến thể "Singleton có kiểm soát phiên bản": một `Enforcer` giữ policy trong RAM cho nhanh, nhưng trước mỗi lần `enforce` nó so `(max(id), count(*))` của bảng `CASBIN_RULE`; khác thì nạp lại. Nhờ đó khi ADMIN thêm/xóa rule ở tab Phân quyền, các worker khác cũng thấy ngay mà không cần khởi động lại.

### 3.5 Cache bí mật trong RAM

`backend/app/shared/adapters/secrets/docker_secret.py`:

```python
def get_secret(self, name: str) -> str:
    if name in self._cache:
        return self._cache[name]

    secret_file = self._secrets_dir / name
    if secret_file.is_file():
        value = secret_file.read_text(encoding="utf-8").strip()
        self._cache[name] = value
        return value
```

`DockerSecretProvider` chỉ đọc file `/run/secrets/*` lần đầu rồi nhớ trong `self._cache`, tránh đọc đĩa ở mỗi request.

## 4. Vì sao dùng Singleton ở đây

1. **Hiệu năng:** connection pool và policy Casbin tốn hàng chục ms để khởi tạo; tạo lại mỗi request sẽ làm API chậm và tăng tải PostgreSQL.
2. **Nhất quán:** một `Settings` duy nhất bảo đảm mọi nơi đọc cùng `SESSION_IDLE_TIMEOUT_MINUTES`, `LOGIN_MAX_FAILED_ATTEMPTS`…, không có chuyện router A khóa 5 lần còn router B khóa 3 lần.
3. **Đúng ngữ nghĩa quyền:** quyền phải là một nguồn sự thật. Nhiều `Enforcer` rời rạc sẽ cho kết quả 403/200 khác nhau tuỳ request.
4. **Vẫn test được:** `build_container(settings=..., database_url=...)` nhận tham số, nên unit test truyền SQLite trong bộ nhớ mà không cần Docker hay PostgreSQL.

## 5. Cái giá phải trả và cách dự án giảm thiểu

| Rủi ro của Singleton | Cách dự án xử lý |
|---|---|
| Trạng thái toàn cục làm test khó tách rời | Container nhận tham số; `Session`, `UnitOfWork` tạo mới mỗi lần; lõi domain là hàm thuần |
| Chạy nhiều tiến trình (`uvicorn --workers 2`) thì mỗi worker một "singleton" riêng | Không giữ quyền trong bộ nhớ lâu dài: `CasbinPolicyEngine` so marker với CSDL; phiên đăng nhập lưu ở bảng `PHIEN_DANG_NHAP` chứ không lưu trong RAM |
| Singleton giữ tài nguyên sống mãi, khó giải phóng | `Engine` đóng khi tiến trình kết thúc; không có Singleton nào giữ dữ liệu người dùng |
| Dễ bị lạm dụng thành "biến toàn cục" tuỳ tiện | Chỉ 5 thành phần ở mục 2 là Singleton; mọi thứ khác đi qua tham số hàm hoặc Port |

**Kết luận:** Singleton trong BlueMoon-FMS không dùng để "tiện tay lấy ở đâu cũng được", mà dùng cho **tài nguyên dùng chung đắt tiền và phải duy nhất** (cấu hình, container, engine, bộ máy quyền, cache bí mật). Trạng thái của người dùng — phiên đăng nhập, giao dịch CSDL — luôn được tạo mới theo từng request.
