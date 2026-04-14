# Plan: Task Assignment

**Spec:** [002-task-assignment/spec.md](./spec.md)
**Status:** Approved
**Extends:** [001-task-api plan](../../../../01-task-api-server/.specify/specs/001-task-api/plan.md)

---

## Technical Context

No changes to the existing stack. This plan modifies three files in the existing task API:

- **Runtime:** Node.js 20 LTS (unchanged)
- **Language:** TypeScript 5.x, strict mode (unchanged)
- **HTTP framework:** Express 4.x (unchanged)
- **Storage:** In-memory `Map<string, Task>` (unchanged)

The scope of this plan is deliberately narrow: add the `assignee` field to types, handle it in the service, and verify the route handlers already forward it correctly. No new files are required.

---

## Architecture Overview

No architectural changes. The existing three-layer structure (types → service → routes) handles the assignment feature without modification. The change is **data-model driven**: extending the `Task` interface flows naturally through the layers.

```
PATCH /tasks/:id  { assignee: { userId: "u1", displayName: "Alice" } }
    ↓
routes/tasks.ts         ← unchanged: already forwards req.body to service input
    ↓
services/taskService.ts ← extended: validate and merge assignee in update()
    ↓
types/task.ts           ← extended: TaskAssignee interface, assignee? on Task
```

---

## Data Model

Changes are **additive only**. The existing `Task`, `CreateTaskInput`, and `UpdateTaskInput` interfaces are extended — not replaced.

```typescript
// New interface — added to src/types/task.ts
interface TaskAssignee {
  userId: string;
  displayName: string;
}

// Extended — assignee field added (optional)
interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: TaskAssignee;  // NEW — FR-01
  createdAt: string;
  updatedAt: string;
}

// Extended — assignee field added (optional)
interface CreateTaskInput {
  title: string;
  description?: string;
  assignee?: TaskAssignee;  // NEW — FR-02
}

// Extended — assignee field added (optional, null to clear)
interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assignee?: TaskAssignee | null;  // NEW — FR-03, FR-04: null clears the assignment
}
```

The `assignee` field in `UpdateTaskInput` is typed as `TaskAssignee | null` rather than just `TaskAssignee | undefined`. This distinction matters:
- `undefined` (field absent from the request): do not change the existing assignee.
- `null` (field explicitly set to null): clear the existing assignee.
- `TaskAssignee` (field present with a value): set or replace the assignee.

---

## API Contracts

Only the `POST /tasks` and `PATCH /tasks/:id` endpoints are affected. Their paths, methods, and success status codes do not change. The only change is the addition of an optional `assignee` field in request and response bodies.

### Create a task (extended)

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/tasks` |
| **Request body** | `{ "title": "string", "description"?: "string", "assignee"?: { "userId": "string", "displayName": "string" } }` |
| **Success response** | `201 Created` — full `Task` object, now including `assignee` if one was provided |
| **New error case** | `400 Bad Request` — `assignee` object provided but missing `userId` or `displayName` |
| **Backward compat** | Requests without `assignee` behave identically to before — response does not include `assignee` field |

### Update a task (extended)

| | |
|---|---|
| **Method** | `PATCH` |
| **Path** | `/tasks/:id` |
| **Request body** | Any subset of `{ "title": string, "description": string, "status": TaskStatus, "assignee": TaskAssignee \| null }` |
| **Success response** | `200 OK` — full updated `Task` object |
| **New behavior** | `"assignee": null` clears the assignee; `"assignee": { ... }` sets or replaces it |
| **New error case** | `400 Bad Request` — `assignee` object provided but missing `userId` or `displayName` |
| **Backward compat** | Requests without `assignee` field behave identically to before |

All other endpoints (`GET /tasks`, `GET /tasks/:id`, `DELETE /tasks/:id`) are **read-only with respect to this change** — they return the `assignee` field when present, and the response shape is otherwise unchanged.

---

## Implementation Approach

### Phase 1: Extend types
Add `TaskAssignee` interface and extend `Task`, `CreateTaskInput`, and `UpdateTaskInput` in `src/types/task.ts`.

### Phase 2: Extend service methods
In `taskService.ts`, add a private `validateAssignee()` helper that checks both `userId` and `displayName` are non-empty strings (throws `AppError(400)` if not). Update `create()` to accept and store `assignee`. Update `update()` to handle `assignee: undefined` (no change), `assignee: null` (clear), and `assignee: TaskAssignee` (set/replace).

### Phase 3: Verify route passthrough
Verify that `routes/tasks.ts` already forwards `req.body.assignee` to the service input types. With the types extended in Phase 1, TypeScript will catch any gap at compile time. Minimal or no code change expected.

---

## Constitution Check

- ✅ TypeScript strict mode — `assignee?: TaskAssignee` is fully typed; `null` case is explicit in `UpdateTaskInput`
- ✅ No `any` types — `TaskAssignee` is a typed interface; no casting
- ✅ Backward compatibility — all new fields are optional; existing tests are preserved (NFR-01)
- ✅ Routes handle HTTP, services handle business logic — assignee validation in `taskService.ts`, not in the route handler
- ✅ Types define contracts — `TaskAssignee` defined in `types/task.ts` before service or route modification
- ✅ No new files required — change is contained to three existing files, exactly as specified in the spec's Integration Considerations
- ✅ Existing tests must pass — no removal or renaming of existing fields, methods, or routes
- ✅ Validation errors return 400 — `validateAssignee()` throws `AppError(400)`
