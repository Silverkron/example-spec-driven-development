# Taskly API — Project Constitution (Brownfield Reference)

This file is intentionally brief. The Taskly API server already has a constitution that governs all development on this codebase:

**See:** [`../../../01-task-api-server/.specify/memory/constitution.md`](../../../01-task-api-server/.specify/memory/constitution.md)

All principles defined there apply to this feature work without modification. TypeScript strict mode, ESLint, the routes/services/types architecture, error handling conventions, naming conventions, and testing requirements are all unchanged.

---

## Brownfield Context

This is the second spec for the Taskly API server (`spec ID 002`). The first spec (`001-task-api`) established the core task CRUD API. This spec adds task assignment on top of that foundation.

When an AI assistant is working from this constitution, it must:

1. **Read the existing codebase before making changes.** The files in `01-task-api-server/src/` are the baseline. Any modification must be understood in terms of what currently exists, not from scratch.
2. **Preserve backward compatibility.** The existing `Task` interface, existing routes, and existing acceptance criteria from `001-task-api` must continue to work after this feature is added. No existing tests should be broken.
3. **Treat the existing `Task` interface as load-bearing.** The `Task` type has consumers (routes, service methods, tests, and potentially external clients). Adding fields is acceptable. Removing or renaming fields is a breaking change and is not in scope for this spec.

---

## What Has Changed

The only difference between `001-task-api` and this `002-task-assignment` work is the addition of task assignment: a task can now optionally be assigned to a team member. Everything else is unchanged.

When in doubt, defer to the constitution in `01-task-api-server/.specify/memory/constitution.md`.
