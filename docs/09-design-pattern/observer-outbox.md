# Design Pattern: Observer (biến thể Transactional Outbox) – Nhắc nợ tự động

> Người thực hiện: **Đỗ Tuấn Anh (Người 5)** · Nguồn: `backend/app/modules/reporting/domain/outbox_policy.py`, `backend/app/modules/reporting/application/use_cases.py`, `backend/app/modules/reporting/adapters/inbound/router.py`, `backend/app/modules/reporting/adapters/outbound/pg_repos.py`, `backend/app/modules/reporting/adapters/outbound/smtp_adapter.py`.

## 1. Observer Pattern & Transactional Outbox là gì?

* **Observer** (GoF – nhóm Behavioral) tách **bên phát sinh sự kiện (Subject/Producer)** khỏi **bên xử lý hệ quả (Observer/Consumer)**: khi một sự kiện nghiệp vụ xảy ra (ví dụ: *Kế toán kích hoạt nhắc nợ cho đợt thu*), phần lõi không gửi email trực tiếp trong luồng đồng bộ mà phát thông báo cho các bộ xử lý thực hiện sau.
* Trong hệ thống phân tán hoặc có I/O mạng (SMTP), nếu gọi `send_email()` ngay trong request HTTP thì vừa chậm (nếu có hàng trăm hộ nợ), vừa dễ gặp lỗi mất nhất quán (email gửi đi rồi nhưng DB rollback, hoặc ngược lại).
* **BlueMoon-FMS dùng biến thể Transactional Outbox trên PostgreSQL** (`LICH_SU_NHAC_NO`) kết hợp `FastAPI BackgroundTasks`:
  1. **Ghi sự kiện Outbox trong cùng ACID transaction:** Use case lập danh sách `PlannedReminder` qua `build_reminder_outbox_plan` và lưu vào bảng `LICH_SU_NHAC_NO` (`DANG_CHO` hoặc `KHONG_CO_EMAIL`) cùng lúc với nhật ký kiểm toán `REMIND` rồi `uow.commit()`.
  2. **Consumer chạy nền sau commit:** Chỉ sau khi transaction commit thành công, Router mới giao danh sách job cho `BackgroundTasks` (`process_outbox_jobs`) gọi `EmailSenderPort` (`SmtpMailAdapter`) với giới hạn tốc độ 2 thư/giây và cập nhật trạng thái `THANH_CONG` / `LOI_GUI`.

## 2. Sơ đồ hoạt động Outbox trong BlueMoon-FMS

```mermaid
sequenceDiagram
    actor KT as Kế toán (KE_TOAN)
    participant R as router.py<br/>POST /dot-thu/{id}/nhac-no
    participant UC as ReportingUseCases<br/>queue_debt_reminders()
    participant P as outbox_policy.py<br/>build_reminder_outbox_plan()
    participant DB as PostgreSQL<br/>LICH_SU_NHAC_NO (Outbox)
    participant BG as BackgroundTasks<br/>process_outbox_jobs()
    participant SMTP as SmtpMailAdapter<br/>(aiosmtplib)

    KT->>R: Bấm "Gửi nhắc nợ"
    R->>UC: queue_debt_reminders(actor_id, dot_thu_id)
    UC->>P: Kiểm tra BR08 (chưa DA_KHOA), nợ > 0, quota 300/ngày
    P-->>UC: Danh sách PlannedReminder
    UC->>DB: INSERT LICH_SU_NHAC_NO (DANG_CHO / KHONG_CO_EMAIL) + NHAT_KY_TRUY_CAP
    UC->>DB: uow.commit()
    UC-->>R: Trả summary + dispatch_jobs
    R->>BG: background_tasks.add_task(run_outbox_jobs)
    R-->>KT: 200 OK (queued, skipped_no_email, remaining_quota)

    loop Mỗi job (rate limit 2 thư/giây)
        BG->>SMTP: send_email(to_email, subject, body)
        alt Thành công
            SMTP-->>BG: OK
            BG->>DB: UPDATE trang_thai = 'THANH_CONG'
        else Lỗi SMTP
            SMTP-->>BG: Exception
            BG->>DB: UPDATE trang_thai = 'LOI_GUI'
        end
    end
```

## 3. Trích đoạn mã thật

### 3.1 Lập kế hoạch Outbox thuần Python (`outbox_policy.py`)

```python
def build_reminder_outbox_plan(
    *,
    dot_trang_thai: str,
    debtors: list[DebtorTarget],
    sent_today_count: int,
    daily_quota: int,
) -> tuple[list[PlannedReminder], int]:
    """Plan reminder outbox rows enforcing BR08 (only open periods, >0 debt, daily SMTP quota)."""
    if dot_trang_thai == "DA_KHOA":
        raise ConflictError("Đợt thu đã khóa sổ (DA_KHOA), không thể gửi nhắc nợ (BR08).")

    remaining_quota = max(0, daily_quota - sent_today_count)
    planned: list[PlannedReminder] = []

    for d in debtors:
        if d.tong_no_con_lai <= 0:
            continue
        clean_email = (d.email_lien_he or "").strip()
        if not clean_email:
            planned.append(PlannedReminder(..., email_nhan="", trang_thai="KHONG_CO_EMAIL"))
            continue
        if remaining_quota <= 0:
            continue
        remaining_quota -= 1
        planned.append(PlannedReminder(..., email_nhan=clean_email, trang_thai="DANG_CHO"))
    return planned, remaining_quota
```

### 3.2 Kích hoạt Consumer nền sau khi `commit()` (`router.py` & `use_cases.py`)

```python
# router.py
summary, jobs = uc.queue_debt_reminders(
    actor_id=current_user.id, dot_thu_id=dot_thu_id, client_ip=get_client_ip(request)
)
if jobs:
    sender = _resolve_email_sender(request, runtime)
    background_tasks.add_task(c.run_outbox_jobs, sender=sender, jobs=jobs)
return ReminderQueueResponse.model_validate(summary)
```

```python
# use_cases.py
async def process_outbox_jobs(..., rate_limit_per_sec: int = 2) -> None:
    delay = 1.0 / max(1, rate_limit_per_sec)
    for idx, (entry_id, to_email, subject, body) in enumerate(jobs):
        if idx > 0:
            await asyncio.sleep(delay)
        new_status = "THANH_CONG"
        try:
            await sender.send_email(to_email=to_email, subject=subject, body=body)
        except Exception as exc:
            logger.warning("Failed sending reminder #%s: %s", entry_id, exc)
            new_status = "LOI_GUI"

        uow = uow_factory()
        repo: ReminderOutboxPort = outbox_repo_factory(uow)
        with uow:
            repo.update_status(entry_id, new_status)
            uow.commit()
```

## 4. Lợi ích trong kiến trúc BlueMoon-FMS

1. **Không mất dấu & chống quá tải SMTP:** mọi email cần gửi đều có bản ghi trong `LICH_SU_NHAC_NO` (`DANG_CHO` → `THANH_CONG` / `LOI_GUI` / `KHONG_CO_EMAIL`), đồng thời chặn cứng ngưỡng `300` thư/24 giờ và `2` thư/giây.
2. **Tuân thủ Anti-Overengineering (`AGENT.md`):** tận dụng ngay PostgreSQL + `BackgroundTasks` có sẵn của FastAPI, không cần dựng thêm Redis, Celery hay RabbitMQ.
3. **Dễ kiểm thử (Testability):** tầng `domain/` thuần Python test trực tiếp `build_reminder_outbox_plan`, còn `test_sprint4_e2e.py` chỉ cần thay `app.state.email_sender_override = _RecordingEmailSender()` (Adapter giả) mà không phải đụng SMTP thật.
