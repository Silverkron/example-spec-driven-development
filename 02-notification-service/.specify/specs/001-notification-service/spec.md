# Spec: Taskly Notification Service

**Spec ID:** 001-notification-service
**Status:** Approved
**Author:** Taskly Engineering

---

## Overview

The Taskly team has received user feedback that team members miss task updates — they don't notice when a task they care about is created or its status changes. The team has decided to add notifications.

Rather than embedding notification logic directly in the existing task API server, the team has chosen to build a **separate notification microservice**. This keeps the API server focused on task management, makes the notification system independently deployable, and allows the notification delivery mechanism to be changed or extended without touching the core API.

This spec covers the first version of the notification service: a lightweight HTTP service that receives notification events from the task API and delivers them. For the initial version, "delivery" means logging the notification to stdout and sending a basic email via a transactional email provider.

---

## User Stories

1. **As a team member,** I want to receive an email when a new task is created so that I can be aware of new work items without actively checking the app.
2. **As a team member,** I want to receive an email when a task's status changes so that I know when work has progressed or been completed.
3. **As the task API,** I want to send a notification event to a separate service so that my response time to clients is not blocked by notification delivery.
4. **As the Taskly engineering team,** I want the notification service to be deployable and testable independently of the task API so that we can update notification logic without redeploying the entire backend.
5. **As the Taskly engineering team,** I want notification failures to be logged and surfaced without crashing the task API so that a broken notification pipeline does not affect core task management.

---

## Functional Requirements

- **FR-01:** The notification service must expose a `POST /notify` endpoint that the task API can call when a task event occurs.
- **FR-02:** The endpoint must accept a JSON payload that includes: the event type (e.g., `TASK_CREATED`, `TASK_UPDATED`), the task ID, the task title, and the new status.
- **FR-03:** The service must log every received notification event to stdout, including the event type, task ID, and timestamp.
- **FR-04:** The service must attempt to send an email notification for every received event. The email must include the event type, task title, and new status.
- **FR-05:** The recipient email address must be configurable via an environment variable (`NOTIFICATION_RECIPIENT_EMAIL`). For the initial version, all notifications are sent to a single configured address.
- **FR-06:** The service must return HTTP 200 and a JSON confirmation when a notification is successfully received and queued for delivery.
- **FR-07:** If the incoming request body is missing required fields, the service must return HTTP 400 with a descriptive error.
- **FR-08:** If delivery fails (e.g., the email provider is unreachable), the service must log the failure and return HTTP 500 — it must not silently discard the failure.
- **FR-09:** The service must be startable locally without external dependencies, using a "dry run" delivery mode that logs the notification instead of sending a real email when `NODE_ENV=development`.

---

## Non-Functional Requirements

- **NFR-01:** The service must respond to `POST /notify` within 100ms when running in dry-run mode (i.e., when no real email is sent).
- **NFR-02:** The service must be stateless. It does not persist notification history. Each incoming request is processed independently.
- **NFR-03:** The service must not store or log full email addresses in request logs — only the domain portion (e.g., `user@example.com` logged as `***@example.com`).
- **NFR-04:** The `POST /notify` endpoint must be callable from the task API running on a different port on the same host without CORS issues (same-origin or CORS not applicable for server-to-server calls).

---

## Out of Scope

- User-specific notification preferences (who receives which events) — all events go to the single configured recipient.
- Notification history or read receipts — the service does not store records of sent notifications.
- Push notifications, SMS, or Slack integration — email and stdout logging only.
- Retry logic for failed deliveries — failures are logged and reported but not retried automatically.
- Authentication of the `POST /notify` caller — the endpoint is trusted-network only in this version.
- A web UI or dashboard for notifications.

---

## Acceptance Criteria

- **AC-01:** `POST /notify` with a valid payload returns HTTP 200 and `{ "received": true }`.
- **AC-02:** `POST /notify` with a missing `eventType` field returns HTTP 400 and a JSON error body identifying `eventType` as the missing field.
- **AC-03:** When `NODE_ENV=development`, a received notification is logged to stdout and no real email is sent.
- **AC-04:** The log output for a received notification includes the event type, task ID, and an ISO 8601 timestamp.
- **AC-05:** The service starts on the port defined by `PORT` (defaulting to `3001` to avoid conflict with the task API on `3000`).
- **AC-06:** A delivery failure results in HTTP 500 and a log entry that includes the error message — no stack trace in the HTTP response body.
