# Tasks: Taskly REST API Server

**Plan:** [001-task-api/plan.md](./plan.md)
**Total tasks:** 12

---

## Phase 1: Types and Interfaces

- [x] T001 — `src/types/task.ts` — Define the `TaskStatus` union type (`'todo' | 'in-progress' | 'done'`)
- [x] T002 — `src/types/task.ts` — Define the `Task` interface with all fields: `id`, `title`, `description`, `status`, `createdAt`, `updatedAt`
- [x] T003 — `src/types/task.ts` — Define `CreateTaskInput` and `UpdateTaskInput` interfaces

---

## Phase 2: Service Layer

- [x] T004 — `src/services/taskService.ts` — Define `AppError` class with `message` and `statusCode` fields; export it for use in route handlers
- [x] T005 — `src/services/taskService.ts` — Implement `TaskService` class with an in-memory `Map<string, Task>` store and `create(input: CreateTaskInput): Task` method that validates title is non-empty and assigns `id`, `status`, `createdAt`, `updatedAt`
- [x] T006 — `src/services/taskService.ts` — Implement `findAll(): Task[]` method that returns all tasks as an array
- [x] T007 — `src/services/taskService.ts` — Implement `findById(id: string): Task` method that throws `AppError(404)` when the task does not exist
- [x] T008 — `src/services/taskService.ts` — Implement `update(id: string, input: UpdateTaskInput): Task` method that validates status is a valid `TaskStatus` if provided, merges only the provided fields, and updates `updatedAt`
- [x] T009 — `src/services/taskService.ts` — Implement `delete(id: string): void` method that throws `AppError(404)` when the task does not exist

---

## Phase 3: Route Handlers

- [x] T010 — `src/routes/tasks.ts` — Implement all five route handlers (`POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`) using an Express Router; each handler calls the appropriate `TaskService` method and maps `AppError` to the correct HTTP response

---

## Phase 4: Server Wiring

- [x] T011 — `src/server.ts` — Create the Express app, apply JSON body parsing middleware, mount the task router at `/tasks`, and register a global error-handling middleware that serializes `AppError` instances as `{ "error": string }` JSON responses
- [x] T012 — `src/server.ts` — Start the HTTP listener on `process.env.PORT` (defaulting to `3000`) and log the bound address to stdout

---

## Notes

- T001–T003 must be completed before T004–T009 (types are imported by the service).
- T004–T009 must be completed before T010 (routes import the service and `AppError`).
- T010 must be completed before T011–T012 (server imports the router).
- T004 (`AppError`) should be defined first within Phase 2, as all other service methods depend on it for error throwing.
- The in-memory store in T005 is module-level state within `TaskService`. For unit tests, instantiate a fresh `TaskService` in each test's `beforeEach` block to avoid state leaking between tests.
