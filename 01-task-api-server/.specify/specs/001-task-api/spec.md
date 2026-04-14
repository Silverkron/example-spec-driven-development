# Spec: Taskly REST API Server

**Spec ID:** 001-task-api
**Status:** Approved
**Author:** Taskly Engineering

---

## Overview

Taskly needs a backend REST API that allows team members to create, view, update, and delete tasks. The API is the single point of access for all task data — it will be consumed by the Taskly web frontend and, in the future, by other internal services.

This spec covers the initial version of the API: task management only. User authentication, team management, and notifications are explicitly out of scope for this iteration.

---

## User Stories

1. **As a team member,** I want to create a new task with a title and optional description so that I can track work that needs to be done.
2. **As a team member,** I want to list all tasks so that I can see the current state of work across the team.
3. **As a team member,** I want to view the details of a single task so that I can read its full description and current status.
4. **As a team member,** I want to update a task's title, description, or status so that I can keep the task state accurate as work progresses.
5. **As a team member,** I want to delete a task so that I can remove work items that are no longer relevant.

---

## Functional Requirements

- **FR-01:** The API must support creating a task. A task requires a title (string, non-empty). Description is optional.
- **FR-02:** The API must support listing all tasks. The response must include every task in the system.
- **FR-03:** Every task must have a `status` field. Valid statuses are: `todo`, `in-progress`, `done`. New tasks default to `todo`.
- **FR-04:** The API must support retrieving a single task by its unique identifier.
- **FR-05:** The API must support updating a task. Any combination of `title`, `description`, and `status` may be updated in a single request. Fields not included in the request must not be modified.
- **FR-06:** The API must support deleting a task by its unique identifier.
- **FR-07:** Each task must record the timestamp when it was created and when it was last updated.
- **FR-08:** Task identifiers must be unique and persistent. Once assigned, a task's identifier must not change.
- **FR-09:** Requests with invalid data (missing required fields, invalid status values) must be rejected with a descriptive error response.
- **FR-10:** Requests for tasks that do not exist must return a clear not-found response.

---

## Non-Functional Requirements

- **NFR-01:** The API must return responses within 200ms for all operations under normal load (single-node, no external database).
- **NFR-02:** The API must return all responses in JSON format with a `Content-Type: application/json` header.
- **NFR-03:** The API must be stateless: each request must carry all information needed to process it. No session cookies.
- **NFR-04:** The API must be runnable locally by any developer on the team without external dependencies. For the initial version, in-memory storage is acceptable.

---

## Out of Scope

- User authentication and authorization — all endpoints are unauthenticated in this version.
- Persistent storage — an in-memory store is sufficient for the initial version. Database integration is a separate spec.
- Task assignment to users — this will be addressed in a future spec (see `002-task-assignment`).
- Pagination for the task list — all tasks are returned in a single response for the initial version.
- Task prioritization, labels, or due dates.
- Notification of any kind when tasks are created or updated.

---

## Acceptance Criteria

- **AC-01:** `POST /tasks` with a valid body returns HTTP 201 and the created task including its assigned `id`, `status` (`todo`), `createdAt`, and `updatedAt`.
- **AC-02:** `POST /tasks` with a missing `title` field returns HTTP 400 and a JSON error body identifying `title` as the invalid field.
- **AC-03:** `GET /tasks` returns HTTP 200 and a JSON array of all tasks. Returns an empty array when no tasks exist.
- **AC-04:** `GET /tasks/:id` returns HTTP 200 and the task when the task exists.
- **AC-05:** `GET /tasks/:id` for a non-existent ID returns HTTP 404.
- **AC-06:** `PATCH /tasks/:id` with `{ "status": "in-progress" }` updates only the status and returns the full updated task.
- **AC-07:** `PATCH /tasks/:id` with `{ "status": "archived" }` returns HTTP 400 — `"archived"` is not a valid status.
- **AC-08:** `DELETE /tasks/:id` returns HTTP 204 and removes the task from subsequent `GET /tasks` responses.
- **AC-09:** `DELETE /tasks/:id` for a non-existent ID returns HTTP 404.
