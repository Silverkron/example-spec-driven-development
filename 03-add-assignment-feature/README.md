# Scenario 3 — Task Assignment Feature

## The Story

The Taskly API has been running in production for a few weeks. The notification service is live. The product manager walks over to the engineering team with a simple request: "Can we add task assignment? Just a way to say 'this task belongs to Alice.'"

The engineering team has been here before. "Simple" feature requests on a live API often hide tricky edge cases: What happens to existing tasks? Do clients break if the response shape changes? What if the assignee field is missing from the request?

Rather than diving straight into the code, the team applies SDD again. But this time it's different. They're not building from scratch. They're working in a brownfield — a codebase that exists, is in production, and has consumers. The spec needs to reflect that.

---

## Walking Through the Artifacts

### Step 1: The Constitution

**File:** [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)

Open this file and notice how different it is from the constitutions in Scenarios 1 and 2. It's short. It says: the full constitution lives in Scenario 1. Read that. Everything there applies here too.

Then it adds three brownfield-specific mandates:

1. Read the existing codebase before making changes.
2. Preserve backward compatibility.
3. Treat the existing `Task` interface as load-bearing.

This is what it looks like when SDD handles a project that already has a constitution. The team doesn't rewrite the principles — they reference them and add only what's new. The constitution file becomes a brownfield briefing.

### Step 2: The Spec

**File:** [`.specify/specs/002-task-assignment/spec.md`](./.specify/specs/002-task-assignment/spec.md)

The spec for this feature is unusual in one important way: it has an **Integration Considerations** section. This section does not exist in Scenario 1's spec, because Scenario 1 was greenfield — there was nothing to integrate with.

Read the Integration Considerations section carefully. It contains three distinct things:

**A table of files that will be modified.** `src/types/task.ts`, `src/services/taskService.ts`, `src/routes/tasks.ts`. Not `src/server.ts` — that file doesn't need to change and the spec says so explicitly. This prevents an AI from "helpfully" touching the server file when it doesn't need to.

**A table of files that must NOT be modified.** This is the brownfield developer's equivalent of the Out of Scope section. Naming what must not change is as important as naming what must change. An AI given this spec knows that `server.ts` is off-limits.

**Backward compatibility constraints written out explicitly.** The `Task` interface is extended, not replaced. The `PATCH /tasks/:id` handler requires no logic changes. No existing method signatures change. These constraints are stated in the spec — not assumed, not hoped for, but explicitly documented as requirements that must be verified before the work is considered done.

Notice that AC-06 in the acceptance criteria reads: *"All existing 001-task-api acceptance criteria (AC-01 through AC-09 from that spec) continue to pass."* A spec for a brownfield feature explicitly includes the existing spec's acceptance criteria as acceptance criteria. This is how SDD prevents regressions.

### Step 3: The Plan

**File:** [`.specify/specs/002-task-assignment/plan.md`](./.specify/specs/002-task-assignment/plan.md)

The plan's Architecture Overview is the shortest of all three scenarios. That's correct. No architectural changes are needed — the three-layer structure from Scenario 1 handles this feature without modification. The plan acknowledges this explicitly: "the change is data-model driven."

The data model section shows something worth studying: the `UpdateTaskInput` interface now has `assignee?: TaskAssignee | null`. The `null` value is not a mistake. It's the mechanism for *clearing* an assignment. This three-state design (`undefined` = no change, `null` = clear, `TaskAssignee` = set) is a deliberate technical decision that lives in the plan — not in the spec (which only said "a task can be unassigned") and not in the tasks file (which is too granular for this kind of design reasoning).

This is what the plan phase is for: turning a requirement like "you can remove an assignment" into a precise technical decision about type shapes.

### Step 4: The Tasks

**File:** [`.specify/specs/002-task-assignment/tasks.md`](./.specify/specs/002-task-assignment/tasks.md)

Eight tasks for a feature that changes three files. This may feel like over-specification, but look at what the granularity catches: T006 specifically handles the `undefined`/`null`/`TaskAssignee` three-way logic in the `update()` method. The Notes section calls out the `null` vs `undefined` distinction in JavaScript and warns against moving the logic to the route handler.

Without this granularity, an AI assistant might implement the `null` case incorrectly (treating `null` as `undefined` and not clearing the assignee), or might drift the logic into the route handler (violating the constitution's "routes handle HTTP" principle). The tasks file is specific enough to prevent both mistakes.

Also notice the final note: *"If you feel the urge to create a new file, re-read the Integration Considerations section of the spec."* This is a guard rail. When working with AI assistants on brownfield features, the AI sometimes generates new files instead of modifying existing ones, because new files are easier than understanding what already exists. The tasks file explicitly names this anti-pattern.

### Step 5: The Code

**Directory:** [`src/`](./src/)

The files in this directory are the *modified* versions of the Scenario 1 code. They contain `// CHANGE FROM SCENARIO 1` headers and `// NEW` / `// CHANGED` inline comments throughout.

Read the code in this order:

1. [`src/types/assignment.ts`](./src/types/assignment.ts) — The extended types. Notice how `TaskAssignee` is a new interface, but `Task`, `CreateTaskInput`, and `UpdateTaskInput` are just extended with optional fields. The file shows the "unchanged" and "extended" sections explicitly.

2. [`src/services/taskService.ts`](./src/services/taskService.ts) — The extended service. Find the three `// NEW` blocks: the `validateAssignee()` private method, the assignee handling in `create()`, and the three-way assignee logic in `update()`. Everything else is the same as Scenario 1.

3. [`src/routes/tasks.ts`](./src/routes/tasks.ts) — The minimally changed routes. Two `// NEW` lines added: `assignee: req.body.assignee` in the `POST /` and `PATCH /:id` handlers. Nothing else changed. The route file is nearly identical to Scenario 1 — which is exactly what the plan predicted.

---

## SDD Learning Points

**The Integration Considerations section is what makes brownfield SDD safe.** Without it, adding a feature to an existing API is a guessing game. Which files need to change? Which fields are safe to modify? Which existing tests must not break? SDD's Integration Considerations section makes all of this explicit — before the AI writes a single line of code. The result is a spec that can be handed to an AI with confidence that it will not accidentally break the existing API.

**Spec drift is prevented by spec continuity.** Notice that this scenario's spec references the previous spec directly: *"Builds on: 001-task-api."* The acceptance criteria explicitly include the previous spec's criteria as a requirement. This is how SDD prevents one of the most common problems in brownfield development: a new feature that works in isolation but breaks the existing behavior it was supposed to extend. The spec makes that requirement explicit, the plan honors it, and the tasks verify it.

**The plan is where "simple" requirements become precise technical decisions.** The product manager's request was "add task assignment." The spec translated it into user stories and functional requirements. But it took the plan phase to surface the subtle technical question: how does a `PATCH` request *remove* an assignment? The answer (`null` in the request body) is a deliberate design decision. It's in the plan because that's the right phase for it — after requirements are clear, before tasks are written.
