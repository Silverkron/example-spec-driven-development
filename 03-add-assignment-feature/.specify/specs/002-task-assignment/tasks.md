# Tasks: Task Assignment

**Plan:** [002-task-assignment/plan.md](./plan.md)
**Total tasks:** 8
**Files modified:** 3 (no new files)

---

## Phase 1: Extend Types

- [x] T001 — `src/types/task.ts` — Add the `TaskAssignee` interface with `userId: string` and `displayName: string` fields; export it
- [x] T002 — `src/types/task.ts` — Add optional `assignee?: TaskAssignee` to the `Task` interface (after `status`, before `createdAt`)
- [x] T003 — `src/types/task.ts` — Add optional `assignee?: TaskAssignee` to `CreateTaskInput`; add `assignee?: TaskAssignee | null` to `UpdateTaskInput` (null clears the assignment — see FR-04)

---

## Phase 2: Extend Service Methods

- [x] T004 — `src/services/taskService.ts` — Add a private `validateAssignee(assignee: TaskAssignee): void` method to `TaskService` that throws `AppError('assignee.userId is required', 400)` if `userId` is empty and `AppError('assignee.displayName is required', 400)` if `displayName` is empty
- [x] T005 — `src/services/taskService.ts` — In the `create()` method: call `validateAssignee()` if `input.assignee` is provided; include `assignee: input.assignee` in the constructed `Task` object (FR-02)
- [x] T006 — `src/services/taskService.ts` — In the `update()` method: handle three `assignee` cases — `undefined` (leave existing unchanged), `null` (delete the `assignee` key from the updated task), `TaskAssignee` (call `validateAssignee()` then set the new value) (FR-03, FR-04)

---

## Phase 3: Verify Route Passthrough

- [x] T007 — `src/routes/tasks.ts` — In the `POST /` handler, add `assignee: req.body.assignee` to the `CreateTaskInput` object passed to `service.create()`
- [x] T008 — `src/routes/tasks.ts` — In the `PATCH /:id` handler, add `assignee: req.body.assignee` to the `UpdateTaskInput` object passed to `service.update()` (handles `undefined`, `null`, and `TaskAssignee` values transparently)

---

## Notes

- T001–T003 must complete before T004–T006 (service imports the updated types).
- T004–T006 must complete before T007–T008 (TypeScript will verify the route passthrough compiles against the updated input types).
- T006 requires careful handling of the `null` vs `undefined` distinction in JavaScript:
  - `req.body.assignee === undefined` means the field was not sent — do not change the existing assignee.
  - `req.body.assignee === null` means the field was explicitly set to null — clear the assignee.
  - Use `'assignee' in req.body` or check for `null` explicitly in the service, not in the route handler.
- After T003, run the existing test suite to confirm no TypeScript compile errors were introduced. All existing tests must pass before T004 begins (NFR-01 from the spec).
- This feature adds no new routes and no new files. If you feel the urge to create a new file, re-read the Integration Considerations section of the spec.
