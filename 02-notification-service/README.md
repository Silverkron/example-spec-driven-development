# Scenario 2 — Notification Service

## The Story

The Taskly API server is live. Users are happy with task management, but the product team has heard a consistent complaint: team members miss task updates. They log in and find tasks they care about have changed status without anyone telling them.

The engineering team agrees to add notifications. After a short discussion, they decide not to embed notification logic inside the existing task API. Their reasoning: notifications are a distinct concern. The API server should stay focused on task management. If the notification system needs to change — or breaks — it should be isolated from the core API.

The decision is made: build a separate notification microservice. Before writing any code, the team applies SDD.

---

## Walking Through the Artifacts

### Step 1: The Constitution

**File:** [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)

Notice that this is a **new constitution file**, separate from the one in Scenario 1. This is one of the key demonstrations of Scenario 2: in SDD, a separate microservice gets its own constitution.

The notification service constitution shares some principles with the task API constitution (TypeScript strict mode, ESLint, no `any`, routes vs. services separation). But it also adds principles that are specific to this service's context:

- **Inter-service communication rules** — the service is always the receiver, never the caller; the API server calls fire-and-forget.
- **Delivery failure handling** — failures must be logged and surfaced but must not crash the service.
- **No leaking of email addresses in logs** — a privacy constraint that doesn't exist in the task API.

The fact that each service has its own constitution is not duplication — it's encapsulation. The notification service's constitution can evolve independently. If the team adds SMS delivery and new naming conventions for SMS-specific code, they update the notification service's constitution without touching the task API's.

### Step 2: The Spec

**File:** [`.specify/specs/001-notification-service/spec.md`](./.specify/specs/001-notification-service/spec.md)

The spec makes the architectural decision concrete in plain language. Read User Story 3: *"As the task API, I want to send a notification event to a separate service so that my response time to clients is not blocked by notification delivery."* The task API is a user of this service — not just a human team member.

Notice that the Out of Scope section is decisive: no retry logic, no notification history, no authentication on the endpoint. This is intentional restraint. SDD's explicit Out of Scope section forces the team to have the "what are we NOT building" conversation before implementation begins — rather than discovering ambiguous scope mid-sprint.

### Step 3: The Plan

**File:** [`.specify/specs/001-notification-service/plan.md`](./.specify/specs/001-notification-service/plan.md)

The most important architectural decision in this plan is the `DeliveryChannel` interface. Read the Architecture Overview section: the plan introduces an abstraction layer between the `NotificationService` and the actual delivery mechanism. This decision is not arbitrary — it's driven by two requirements in the spec:

1. FR-09: the service must work locally without sending real emails.
2. The constitution's testing requirement: tests must not send real emails.

The `DeliveryChannel` interface satisfies both. In development (and in tests), you inject `LogDeliveryChannel`. In production, you inject `EmailDeliveryChannel`. The `NotificationService` code doesn't change between environments.

Also notice the `NotificationPayload` interface in the data model. This interface defines the **inter-service contract** — the exact JSON shape the task API must send when calling `POST /notify`. It's defined here (in the notification service's plan) and the task API will need to conform to it. SDD makes this contract explicit before any code is written on either side.

### Step 4: The Tasks

**File:** [`.specify/specs/001-notification-service/tasks.md`](./.specify/specs/001-notification-service/tasks.md)

Compare the task breakdown here to Scenario 1's. The phases map exactly to the plan's phases — but notice Phase 2 is split into two tasks for two implementations of the same interface (T004 for `LogDeliveryChannel`, T005 for `EmailDeliveryChannel`). The Notes section calls out that `EmailDeliveryChannel` should read environment variables at construction time, not module load time — a subtle but important implementation detail that the task breakdown surfaces explicitly.

### Step 5: The Code

**Directory:** [`src/`](./src/)

Read the code in this order:

1. [`src/types/notification.ts`](./src/types/notification.ts) — The `NotificationPayload` and `DeliveryChannel` interface. Notice how the interface is the center of the design.
2. [`src/services/notificationService.ts`](./src/services/notificationService.ts) — `LogDeliveryChannel`, `EmailDeliveryChannel`, and `NotificationService`. The service's `process()` method calls `this.channel.deliver()` — it never calls Nodemailer directly.
3. [`src/routes/notifications.ts`](./src/routes/notifications.ts) — Two route handlers: `POST /notify` and `GET /health`. The route handler for `POST /notify` is eight lines of meaningful code.
4. [`src/server.ts`](./src/server.ts) — The `NODE_ENV` check that selects the delivery channel lives here, at the composition root. The service layer never checks `NODE_ENV`.

---

## SDD Learning Points

**A separate microservice gets its own constitution.** SDD scales to distributed architectures by giving each service its own governing document. The notification service's constitution inherits the team's general coding principles but adds service-specific constraints: inter-service communication rules, privacy requirements for log output, and testing constraints around real email delivery. Having a separate constitution is not overhead — it's the mechanism that keeps the service coherent as it evolves independently.

**The spec defines the inter-service contract before any code is written.** The `NotificationPayload` interface was defined in the plan phase, not during implementation. This means both the task API team and the notification service team can work in parallel: the API team knows what payload to send, and the notification service team knows what payload to expect. Without SDD, this contract often emerges ad hoc and causes integration bugs.

---

## What's Next

In Scenario 3, the Taskly product manager requests a new feature: tasks should be assignable to a specific team member. This is the first time the team is adding a feature to an *existing* codebase. You'll see how SDD handles brownfield development — specifically, how the spec's Integration Considerations section prevents breaking existing behavior.

**Continue to [Scenario 3 — Task Assignment Feature](../03-add-assignment-feature/README.md).**
