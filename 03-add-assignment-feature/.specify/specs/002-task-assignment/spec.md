# Spec: Task Assignment

**Spec ID:** 002-task-assignment
**Status:** Approved
**Author:** Taskly Engineering
**Builds on:** [001-task-api](../../../../01-task-api-server/.specify/specs/001-task-api/spec.md)

---

## Overview

The Taskly team has observed that tasks often get lost because there is no clear owner. Team members create tasks but no one picks them up because everyone assumes someone else is handling it.

The product team requests a solution: tasks should be assignable to a specific team member. The assignment is optional — unassigned tasks must continue to work exactly as they do today. When a task is assigned, the assignee's information is stored on the task and visible in the task response.

This spec is **additive** — it extends the existing task API without removing or modifying any current behavior. All existing endpoints must continue to work without change.

---

## User Stories

1. **As a team lead,** I want to assign a task to a specific team member when creating it so that ownership is clear from the start.
2. **As a team lead,** I want to assign or reassign a task to a different team member by updating it so that ownership can change as the project evolves.
3. **As a team member,** I want to see who a task is assigned to when I view it so that I know who to contact about progress.
4. **As a team member,** I want to be able to create and update tasks without providing an assignee so that task assignment remains optional and does not break my existing workflow.
5. **As the Taskly engineering team,** I want to add assignment to the existing task model without breaking any current API consumers so that this change can be deployed safely.

---

## Functional Requirements

- **FR-01:** A task may have an optional `assignee` field. If present, it must include the assignee's `userId` (string) and `displayName` (string).
- **FR-02:** Assignment can be set at creation time: `POST /tasks` may include an optional `assignee` object in the request body.
- **FR-03:** Assignment can be set or changed on an existing task: `PATCH /tasks/:id` may include an optional `assignee` object.
- **FR-04:** An existing assignment can be cleared by including `"assignee": null` in a `PATCH /tasks/:id` request.
- **FR-05:** If no assignee is provided on task creation, the task's `assignee` field must be `undefined` (not `null`, not an empty object). Existing tasks with no assignee must not be affected by this change.
- **FR-06:** The `GET /tasks` and `GET /tasks/:id` responses must include the `assignee` field when one is set, and omit it when none is set. The response shape must not change for tasks without an assignee.
- **FR-07:** If an `assignee` object is provided but is missing either `userId` or `displayName`, the request must be rejected with HTTP 400.
- **FR-08:** Assignment changes must be reflected in the task's `updatedAt` timestamp.

---

## Non-Functional Requirements

- **NFR-01:** All existing acceptance criteria from `001-task-api` must continue to pass without modification. This feature is purely additive.
- **NFR-02:** The `assignee` field must not be required in any existing or new endpoint. Assignment remains optional throughout.
- **NFR-03:** The addition of `assignee` must not increase response time beyond the existing 200ms threshold.

---

## Out of Scope

- Validating that the `userId` in the assignee corresponds to a real user — the API does not have a user service to check against in this iteration.
- Filtering or querying tasks by assignee — `GET /tasks` continues to return all tasks.
- Notification when a task is assigned — the notification service exists, but triggering it for assignment events is a separate spec.
- Multiple assignees per task — a task has at most one assignee.
- An `assignees` history or audit trail of past assignments.

---

## Integration Considerations

This section documents the integration constraints that apply because this spec extends an existing codebase. These constraints must be verified before implementation is considered complete.

### Files that will be modified

| File | What changes |
|---|---|
| `src/types/task.ts` | Add optional `assignee?: TaskAssignee` field to the `Task` interface; add `TaskAssignee` interface; add `assignee` to `CreateTaskInput` and `UpdateTaskInput` |
| `src/services/taskService.ts` | Handle `assignee` in `create()` and `update()` methods; validate assignee structure when provided |
| `src/routes/tasks.ts` | Pass `assignee` from request body through to service input types — no logic change required |

### Files that must NOT be modified

| File | Reason |
|---|---|
| `src/server.ts` | No change required; server wiring is unaffected |

### Backward compatibility constraints

- **The `Task` interface is extended, not replaced.** The new `assignee` field is optional (`assignee?: TaskAssignee`). All existing code that constructs or reads a `Task` without `assignee` remains valid TypeScript.
- **Existing route handlers require no logic changes.** The `PATCH /tasks/:id` handler already passes `req.body` fields to the service. Adding `assignee` to `UpdateTaskInput` means the existing handler will forward it automatically.
- **No existing service method signatures change.** `create(input: CreateTaskInput)` and `update(id, input: UpdateTaskInput)` are extended through their input types, not replaced.

### Existing tests that must continue to pass

All acceptance criteria from `001-task-api` (AC-01 through AC-09) must pass without modification after this change is deployed. Specifically:
- Tasks created without an `assignee` must not include an `assignee` field in the response (FR-06, FR-05).
- `PATCH /tasks/:id` with only `{ "status": "in-progress" }` must update only the status (AC-06) — existing PATCH behavior is unchanged.

---

## Acceptance Criteria

- **AC-01:** `POST /tasks` with `{ "title": "...", "assignee": { "userId": "u1", "displayName": "Alice" } }` returns HTTP 201 with the task including the `assignee` object.
- **AC-02:** `POST /tasks` without an `assignee` field returns HTTP 201 with a task that does NOT include an `assignee` field (backward compatible).
- **AC-03:** `PATCH /tasks/:id` with `{ "assignee": { "userId": "u2", "displayName": "Bob" } }` updates the assignee and returns the full updated task.
- **AC-04:** `PATCH /tasks/:id` with `{ "assignee": null }` clears the assignee; the returned task does not include an `assignee` field.
- **AC-05:** `PATCH /tasks/:id` with `{ "assignee": { "userId": "u1" } }` (missing `displayName`) returns HTTP 400.
- **AC-06:** All existing `001-task-api` acceptance criteria (AC-01 through AC-09 from that spec) continue to pass.
