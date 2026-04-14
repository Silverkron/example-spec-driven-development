# Scenario 1 — Task API Server

## The Story

The Taskly project has just kicked off. The product manager has shared the requirements: the team needs a REST API that lets team members create, view, update, and delete tasks. There is no existing codebase — this is greenfield development.

A developer on the team has decided to apply Spec-Driven Development before writing any code. Their first move is not to open a terminal. It's to open a text editor and write a spec.

---

## Walking Through the Artifacts

### Step 1: The Constitution

**File:** [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)

Before any feature-specific work begins, the developer writes the **constitution** — a document that defines the non-negotiable principles for the entire Taskly project. This is not a spec for a specific feature. It's the project's standing rules: TypeScript strict mode, how errors must be handled, how the codebase must be structured, what tests are required.

The constitution is written once per project (not once per feature) and is included as context in every subsequent AI session. Think of it as a persistent system prompt that keeps the AI operating within the team's established norms, even weeks or months after the project started.

Notice that the constitution says nothing about what Taskly does — it only says how it must be built.

### Step 2: The Spec

**File:** [`.specify/specs/001-task-api/spec.md`](./.specify/specs/001-task-api/spec.md)

With the constitution in place, the developer writes the spec for the first feature: the task API. The spec describes **what** is being built and **why** — in non-technical terms.

A few things to notice:

- **The spec does not mention Express.** Or Node.js. Or TypeScript. The tech stack is irrelevant at this phase — the spec captures requirements, not implementation decisions. This is intentional and important. If the team decides to switch from Express to Fastify later, the spec does not change. Only the plan changes.

- **The Out of Scope section is as important as the requirements.** Explicitly naming what is *not* included prevents scope creep during implementation. When the AI is implementing this spec, it will not add authentication or pagination just because they seem like "obvious" additions — they are explicitly excluded.

- **Acceptance criteria are testable.** Each criterion is specific enough that a developer (or an automated test) can verify whether it passes. "The API works correctly" is not an acceptance criterion. "POST /tasks with a missing title field returns HTTP 400 and a JSON error body identifying title as the invalid field" is.

### Step 3: The Plan

**File:** [`.specify/specs/001-task-api/plan.md`](./.specify/specs/001-task-api/plan.md)

The plan is where technical decisions appear for the first time. The spec said "the API must support creating a task." The plan says "we will use Express 4.x, the task entity will have these TypeScript interfaces, and the POST /tasks endpoint will accept this request body and return this response shape."

A few things to notice:

- **The plan references the spec throughout.** The data model section does not invent requirements — it translates the requirements from the spec into TypeScript types. Every interface field traces back to a functional requirement.

- **The constitution check is mandatory.** At the end of the plan, the developer explicitly verifies that every principle in the constitution is satisfied. This is the moment where architectural shortcuts get caught — before any code is written. If the plan violated the constitution (for example, if it put validation logic in the route handler instead of the service), it would be fixed here, not in a code review after hours of implementation work.

- **The implementation approach is phased.** Rather than describing the code all at once, the plan breaks implementation into four phases. This pacing matters: it means Phase 1 (types) can be fully reviewed before Phase 2 (services) begins. It also makes the task breakdown in the next step more natural.

### Step 4: The Tasks

**File:** [`.specify/specs/001-task-api/tasks.md`](./.specify/specs/001-task-api/tasks.md)

The tasks file translates the plan's four phases into 12 granular, implementation-ready items. Each task identifies a file path and a one-sentence description of what to implement. The tasks are designed so that a developer (or AI) can complete each one without needing to ask clarifying questions.

Notice that the tasks are already checked off in this repository — they represent the completed state after implementation. In a real project, you would start with all boxes unchecked and check them off as the AI completes each one.

The Notes section at the bottom defines the dependency order. This is important when working with an AI: if you ask the AI to implement T010 (routes) before T004 (AppError), it will either fail because the import doesn't exist or invent its own error handling — which will conflict with what the constitution requires.

### Step 5: The Code

**Directory:** [`src/`](./src/)

The TypeScript files are the implementation output. Read them in this order:

1. [`src/types/task.ts`](./src/types/task.ts) — The `Task`, `CreateTaskInput`, and `UpdateTaskInput` interfaces. These are exactly what the plan's data model defined.
2. [`src/services/taskService.ts`](./src/services/taskService.ts) — The `TaskService` class with all business logic. Notice how every public method has a comment referencing the functional requirement it implements (e.g., `// FR-03`, `// FR-09`).
3. [`src/routes/tasks.ts`](./src/routes/tasks.ts) — The five route handlers. Each handler is thin: parse the request, call the service, return the response. The route handlers do not contain any validation or business logic.
4. [`src/server.ts`](./src/server.ts) — The server entry point. Wires together the Express app, mounts the router, and registers error handling. No business logic.

---

## SDD Learning Points

**The spec does not mention the tech stack.** The spec for this scenario describes a REST API for task management — but it never mentions Express, Node.js, or TypeScript. That's correct. A spec describes what the system must do, not what it is built with. The tech stack is a plan-phase decision. This separation matters because requirements are more stable than technology choices. If you mix them, you end up rewriting your specs every time you upgrade a dependency.

**The constitution is the first artifact, not the last.** Many teams write coding standards documents after they have already written a lot of code — as a cleanup exercise. SDD inverts this. The constitution is written before any feature work begins, and it is consulted at the end of every plan (the constitution check). This makes the standards load-bearing from day one, not aspirational after the fact.

---

## What's Next

In Scenario 2, the Taskly team decides to extract notifications into a separate microservice. You'll see how SDD applies to a new service that didn't exist in Scenario 1 — including how a separate service gets its own constitution.

**Continue to [Scenario 2 — Notification Service](../02-notification-service/README.md).**
