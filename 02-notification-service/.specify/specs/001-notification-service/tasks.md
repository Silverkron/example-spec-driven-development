# Tasks: Taskly Notification Service

**Plan:** [001-notification-service/plan.md](./plan.md)
**Total tasks:** 12

---

## Phase 1: Types and Interfaces

- [x] T001 — `src/types/notification.ts` — Define the `NotificationEventType` union type (`'TASK_CREATED' | 'TASK_UPDATED'`)
- [x] T002 — `src/types/notification.ts` — Define `NotificationPayload` interface (the inbound HTTP body shape: `eventType`, `taskId`, `taskTitle`, `newStatus`)
- [x] T003 — `src/types/notification.ts` — Define `NotificationEvent` interface (same as payload plus `receivedAt: string`) and the `DeliveryChannel` interface with a `deliver(event: NotificationEvent): Promise<void>` method

---

## Phase 2: Delivery Channels

- [x] T004 — `src/services/notificationService.ts` — Implement `LogDeliveryChannel` class that implements `DeliveryChannel`; `deliver()` writes a structured log line to stdout including event type, task ID, and timestamp (used in development and tests — FR-09, FR-03)
- [x] T005 — `src/services/notificationService.ts` — Implement `EmailDeliveryChannel` class that implements `DeliveryChannel`; `deliver()` sends an email via Nodemailer using `SMTP_*` environment variables; constructor accepts `recipientEmail: string` (FR-04, FR-05)

---

## Phase 3: Notification Service

- [x] T006 — `src/services/notificationService.ts` — Define `AppError` class with `message` and `statusCode` fields (consistent with the API server convention)
- [x] T007 — `src/services/notificationService.ts` — Implement `NotificationService` class with an injected `DeliveryChannel`; implement `process(payload: NotificationPayload): Promise<void>` that validates required fields (throws `AppError(400)` for missing `eventType`, `taskId`, `taskTitle`, or `newStatus`), builds a `NotificationEvent` with `receivedAt`, logs the event, and calls `this.channel.deliver(event)`
- [x] T008 — `src/services/notificationService.ts` — In `process()`, wrap the `deliver()` call in a try/catch; on failure, log the error (without exposing stack trace externally) and throw `AppError('Delivery failed', 500)` (FR-08)

---

## Phase 4: Route Handlers

- [x] T009 — `src/routes/notifications.ts` — Implement `POST /notify` route handler: parse body as `NotificationPayload`, call `notificationService.process()`, return `{ received: true }` on success; forward errors to next (AC-01, AC-02)
- [x] T010 — `src/routes/notifications.ts` — Implement `GET /health` route handler that returns `{ status: 'ok' }` with HTTP 200

---

## Phase 5: Server Wiring

- [x] T011 — `src/server.ts` — Create Express app, apply JSON middleware, select delivery channel based on `NODE_ENV` (`LogDeliveryChannel` for `development`, `EmailDeliveryChannel` for production), instantiate `NotificationService` with selected channel, mount notification router
- [x] T012 — `src/server.ts` — Register global error middleware that serializes `AppError` as JSON (same pattern as the task API server); start listener on `process.env.PORT` defaulting to `3001`; log bound address to stdout (AC-05)

---

## Notes

- T001–T003 must complete before T004–T008 (types are imported by service implementations).
- T004–T005 must complete before T006–T008 (delivery channels are dependencies of `NotificationService`).
- T006–T008 must complete before T009–T010 (routes import `NotificationService` and `AppError`).
- T009–T010 must complete before T011–T012 (server imports the router).
- `EmailDeliveryChannel` (T005) should be reviewed carefully during implementation: `SMTP_*` environment variables must be read at construction time, not at module load time, to support testing with environment variable overrides.
- The masking of email addresses in logs (NFR-03) should be implemented in `LogDeliveryChannel.deliver()` — not in the route handler.
