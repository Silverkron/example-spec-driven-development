# Plan: Taskly Notification Service

**Spec:** [001-notification-service/spec.md](./spec.md)
**Status:** Approved

---

## Technical Context

- **Runtime:** Node.js 20 LTS (same as the task API server — consistent team toolchain)
- **Language:** TypeScript 5.x, strict mode enabled
- **HTTP framework:** Express 4.x
- **Email delivery:** Nodemailer with a transactional SMTP provider in production; stdout logger in development
- **Environment:** `NODE_ENV`, `PORT` (default `3001`), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFICATION_RECIPIENT_EMAIL`
- **Testing:** Vitest for unit tests, Supertest + Vitest for integration tests

---

## Architecture Overview

```
Task API Server (port 3000)
    |
    | POST /notify  (HTTP fetch, fire-and-forget)
    ↓
Notification Service (port 3001)
    |
    ↓
[ routes/notifications.ts ]      ← parses request, validates payload, calls service
    |
    ↓
[ services/notificationService.ts ]  ← logs event, selects delivery channel, attempts delivery
    |
    ↓
[ DeliveryChannel interface ]    ← EmailDeliveryChannel (production) | LogDeliveryChannel (development)
```

`server.ts` wires the Express app and mounts the notification router. It creates the delivery channel based on `NODE_ENV` and injects it into the `NotificationService`.

The `DeliveryChannel` interface is the key architectural decision: it decouples the service layer from the specific delivery mechanism. This means the service can be unit-tested by injecting a no-op `DeliveryChannel`, and future channels (Slack, SMS) can be added without modifying the service.

---

## Data Model

```typescript
// types/notification.ts

// FR-02: valid event types
type NotificationEventType = 'TASK_CREATED' | 'TASK_UPDATED';

// The payload shape the task API sends to POST /notify (FR-02)
interface NotificationPayload {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
}

// Internal event object, extended with a timestamp for logging (FR-03, FR-04)
interface NotificationEvent {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
  receivedAt: string; // ISO 8601
}

// Delivery channel abstraction — implemented by EmailDeliveryChannel and LogDeliveryChannel
interface DeliveryChannel {
  deliver(event: NotificationEvent): Promise<void>;
}
```

---

## API Contracts

### Receive a notification event

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/notify` |
| **Caller** | Task API server (internal, server-to-server) |
| **Request body** | `{ "eventType": "TASK_CREATED" \| "TASK_UPDATED", "taskId": "string", "taskTitle": "string", "newStatus": "string" }` |
| **Success response** | `200 OK` — `{ "received": true }` |
| **Error responses** | `400 Bad Request` — `{ "error": "eventType is required" }` (or whichever field is missing); `500 Internal Server Error` — `{ "error": "Delivery failed" }` |

### Health check

| | |
|---|---|
| **Method** | `GET` |
| **Path** | `/health` |
| **Request body** | None |
| **Success response** | `200 OK` — `{ "status": "ok" }` |

The health check is a lightweight endpoint for deployment infrastructure. The task API can poll it to verify the notification service is reachable before sending events.

---

## Implementation Approach

### Phase 1: Types and interfaces
Define `NotificationEventType`, `NotificationPayload`, `NotificationEvent`, and the `DeliveryChannel` interface in `types/notification.ts`.

### Phase 2: Delivery channels
Implement `LogDeliveryChannel` (logs to stdout, used in development — FR-09) and `EmailDeliveryChannel` (sends via Nodemailer, used in production — FR-04). Both implement `DeliveryChannel`.

### Phase 3: Notification service
Implement `NotificationService` with a `process(payload: NotificationPayload): Promise<void>` method. The service validates the payload (FR-07), builds a `NotificationEvent` with a `receivedAt` timestamp (FR-03), logs the event, and delegates delivery to the injected `DeliveryChannel`.

### Phase 4: Route handlers
Implement `POST /notify` and `GET /health` in `routes/notifications.ts`. The notify handler delegates to `NotificationService.process`. Errors from the service are caught and forwarded to error middleware.

### Phase 5: Server wiring
Implement `server.ts`: create the Express app, select the delivery channel based on `NODE_ENV`, instantiate `NotificationService`, mount routes, register error middleware, start the listener on `PORT` (default `3001`).

---

## Constitution Check

- ✅ TypeScript strict mode — consistent with Taskly conventions
- ✅ No `any` types — all payload shapes and service contracts are typed interfaces
- ✅ Routes handle HTTP, services handle delivery logic — enforced by architecture overview; route handler only parses + delegates
- ✅ Types define contracts — `NotificationPayload` is the typed inter-service contract; changing it requires a coordinated update on the API server side
- ✅ No logic in `server.ts` — server only wires dependencies and starts the listener
- ✅ Unit tests for notification service — `DeliveryChannel` is injectable, enabling test doubles
- ✅ Integration tests for `POST /notify` — Supertest exercises the full request cycle
- ✅ Tests must not send real emails — `LogDeliveryChannel` or a custom no-op test double is injected
- ✅ Invalid payloads return 400 — validated in `NotificationService.process` before delivery
- ✅ Delivery failures logged and return 500 — FR-08 handled in service and surfaced by error middleware
- ✅ No stack traces in HTTP responses — global error middleware sanitizes error output
- ✅ Naming: `camelCase` files, `PascalCase` interfaces, `SCREAMING_SNAKE_CASE` event types
