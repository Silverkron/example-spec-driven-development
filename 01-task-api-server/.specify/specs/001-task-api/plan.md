# Plan: Taskly REST API Server

**Spec:** [001-task-api/spec.md](./spec.md)
**Status:** Approved

---

## Technical Context

- **Runtime:** Node.js 20 LTS
- **Language:** TypeScript 5.x, strict mode enabled
- **HTTP framework:** Express 4.x
- **Storage:** In-memory (a plain Map keyed by task ID) — no database for this iteration
- **ID generation:** `crypto.randomUUID()` from Node's built-in `crypto` module — no external package needed
- **Testing:** Vitest for unit tests, Supertest + Vitest for integration tests

---

## Architecture Overview

The server follows a three-layer architecture:

```
HTTP request
    ↓
[ routes/tasks.ts ]       ← parses request, calls service, returns HTTP response
    ↓
[ services/taskService.ts ]  ← business logic, validation, in-memory storage
    ↓
[ types/task.ts ]           ← shared TypeScript interfaces used by both layers
```

`server.ts` wires together the Express app, mounts the task router, and registers error-handling middleware. It has no business logic.

---

## Data Model

```typescript
// types/task.ts

type TaskStatus = 'todo' | 'in-progress' | 'done';

interface Task {
  id: string;           // UUID, assigned on creation
  title: string;        // non-empty string
  description?: string; // optional free text
  status: TaskStatus;   // defaults to 'todo' on creation
  createdAt: string;    // ISO 8601 timestamp
  updatedAt: string;    // ISO 8601 timestamp, updated on every PATCH
}

interface CreateTaskInput {
  title: string;
  description?: string;
}

interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
}
```

---

## API Contracts

### Create a task

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/tasks` |
| **Request body** | `{ "title": "string (required)", "description": "string (optional)" }` |
| **Success response** | `201 Created` — full `Task` object |
| **Error responses** | `400 Bad Request` — `{ "error": "title is required" }` |

### List all tasks

| | |
|---|---|
| **Method** | `GET` |
| **Path** | `/tasks` |
| **Request body** | None |
| **Success response** | `200 OK` — array of `Task` objects (empty array if none exist) |

### Get a task by ID

| | |
|---|---|
| **Method** | `GET` |
| **Path** | `/tasks/:id` |
| **Request body** | None |
| **Success response** | `200 OK` — single `Task` object |
| **Error responses** | `404 Not Found` — `{ "error": "Task not found" }` |

### Update a task

| | |
|---|---|
| **Method** | `PATCH` |
| **Path** | `/tasks/:id` |
| **Request body** | Any subset of `{ "title": string, "description": string, "status": TaskStatus }` |
| **Success response** | `200 OK` — full updated `Task` object |
| **Error responses** | `400 Bad Request` — invalid field values; `404 Not Found` — task does not exist |

### Delete a task

| | |
|---|---|
| **Method** | `DELETE` |
| **Path** | `/tasks/:id` |
| **Request body** | None |
| **Success response** | `204 No Content` — empty body |
| **Error responses** | `404 Not Found` — `{ "error": "Task not found" }` |

---

## Implementation Approach

### Phase 1: Types and interfaces
Define the `Task`, `CreateTaskInput`, and `UpdateTaskInput` interfaces in `types/task.ts`. This is the foundation — all other files depend on it.

### Phase 2: Service layer
Implement `TaskService` in `services/taskService.ts`. The service owns the in-memory store (a `Map<string, Task>`) and exposes five methods: `create`, `findAll`, `findById`, `update`, `delete`. All validation logic lives here. This phase can be fully unit-tested without Express.

### Phase 3: Route handlers
Implement the five route handlers in `routes/tasks.ts`. Each handler delegates to the service and maps service results or errors to HTTP responses. No business logic here — only request parsing and response serialization.

### Phase 4: Server wiring and error handling
Implement `server.ts`: create the Express app, mount the task router at `/tasks`, register a global error-handling middleware that catches `AppError` instances and serializes them as JSON. Start the server.

---

## Constitution Check

- ✅ TypeScript strict mode — declared in technical context, enforced by `tsconfig.json`
- ✅ No `any` types — all interfaces are explicit; storage typed as `Map<string, Task>`
- ✅ Routes handle HTTP, services handle business logic — enforced by architecture overview and phase separation
- ✅ Types define contracts — all entities defined in `types/task.ts` before any implementation
- ✅ No logic in `server.ts` — server file scope restricted to middleware wiring and listener startup
- ✅ Unit tests for service methods — specified in Phase 2 (Vitest)
- ✅ Integration tests for routes — specified in Phase 3 (Supertest + Vitest)
- ✅ All errors are typed — `AppError` class carries HTTP status code
- ✅ Validation errors return 400, not-found errors return 404 — defined in API contracts
- ✅ File naming follows `camelCase` convention — `taskService.ts`, `tasks.ts`
- ✅ Route paths use `kebab-case` plural nouns — `/tasks`, `/tasks/:id`
