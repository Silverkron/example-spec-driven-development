# Taskly Notification Service — Project Constitution

This constitution governs the Taskly Notification Service: a standalone microservice responsible for delivering in-app and email notifications when task events occur. It runs as a separate process from the Taskly API server and communicates over HTTP.

This constitution is specific to the notification service. For the Taskly API server, see `../../../01-task-api-server/.specify/memory/constitution.md`. Some principles are shared; others are specific to this service's context.

---

## Code Quality

- **TypeScript strict mode is required.** No `any` types. No untyped function parameters. All exported functions and class methods must have explicit return types.
- **ESLint is enforced.** The notification service shares the team's ESLint configuration. No inline rule disables without a documented reason.
- **No dead code.** Do not add placeholder handlers, stub notification channels, or commented-out delivery logic. If a channel (e.g., SMS) is not in scope, do not scaffold it.

---

## Architecture

- **Single responsibility per module.** The notification service has one job: receive a notification event over HTTP and deliver it. It does not own task data. It does not persist notification history in this iteration. It does not orchestrate business logic on behalf of the API server.
- **Routes handle HTTP, services handle delivery logic.** The same separation applies here as in the API server. A route handler parses the incoming request and calls the notification service. The notification service decides how to deliver the notification (email, log, etc.).
- **Types define contracts — especially inter-service contracts.** The shape of the HTTP request body that the API server sends to this service is defined as a TypeScript interface (`NotificationPayload`). This contract must not be changed without a corresponding change on the API server side.
- **No logic in `server.ts`.** The server file only wires middleware, mounts routes, and starts the listener.

---

## Testing

- **Unit tests for the notification service layer.** The `NotificationService` class must be unit-testable without starting an HTTP server or making real delivery attempts. Use dependency injection for the delivery channel so it can be replaced with a test double.
- **Integration tests for the `POST /notify` route.** The route must be tested with a real HTTP request (using Supertest or equivalent) to verify the full request-to-response cycle.
- **Tests must not send real emails or make external HTTP calls.** Any external delivery attempt must be wrapped in an injectable interface so tests can swap in a no-op implementation.

---

## Error Handling

- **Invalid payloads return 400.** If the incoming request body is missing required fields or contains unexpected types, the service returns HTTP 400 with a JSON error body.
- **Delivery failures do not crash the service.** If the delivery attempt fails (e.g., email gateway is unreachable), the service logs the error and returns an appropriate HTTP response (500) — it does not let the exception propagate unhandled.
- **No leaking of internal state.** Stack traces and internal error messages must not appear in HTTP responses.

---

## Inter-Service Communication

- **Plain HTTP fetch — no message broker.** Communication between the API server and the notification service is via synchronous HTTP POST. Message queues, event buses, and pub/sub patterns are out of scope for this iteration.
- **The API server is the caller, this service is the receiver.** This service never initiates outbound calls to the API server. The dependency direction is one-way.
- **The notification endpoint is fire-and-forget from the API server's perspective.** The API server calls `POST /notify` and does not block on the response when returning a task response to the client. Notification delivery is a side effect, not a prerequisite.

---

## Naming Conventions

- Consistent with the Taskly API server constitution: `camelCase` for files, `PascalCase` for interfaces, `camelCase` for functions, `SCREAMING_SNAKE_CASE` for constants and environment variables.
- Notification-specific: event type names use `SCREAMING_SNAKE_CASE` (e.g., `TASK_CREATED`, `TASK_UPDATED`) to distinguish them from entity names at a glance.
