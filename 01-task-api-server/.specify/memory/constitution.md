# Taskly API — Project Constitution

This constitution defines the non-negotiable principles for the Taskly API server. Every spec, plan, and implementation decision must conform to these standards. When you are given this file as context, treat it as a binding constraint — not a suggestion.

---

## Code Quality

- **TypeScript strict mode is required.** No `any` types. No type assertions (`as SomeType`) unless the value has already been validated. All function signatures must have explicit return types.
- **ESLint is enforced.** All new code must pass the configured ESLint ruleset without warnings. Do not disable lint rules with inline comments unless accompanied by a documented reason.
- **No dead code.** Do not leave commented-out code, unused imports, or stub functions in the codebase. If something is not needed yet, do not add it yet.

---

## Architecture

- **Routes handle HTTP, services handle business logic.** A route handler is responsible for parsing the request, calling the appropriate service method, and returning the HTTP response. Business logic — validation rules, data manipulation, error conditions — lives in the service layer, not in the route handler.
- **Types define contracts.** All entities (Task, User, etc.) are defined as TypeScript interfaces in the `types/` directory. Route handlers and service methods must use these types — no inline object shapes.
- **No logic in `server.ts`.** The server file is responsible only for wiring together middleware and route modules, and for starting the HTTP listener. It contains no business logic and no route definitions.
- **Dependency injection over global state.** Service instances should be passed as dependencies where possible. Avoid module-level singletons that make testing difficult.

---

## Testing

- **Unit tests for all service methods.** Every public method in a service class must have a corresponding unit test that covers both the happy path and at least one failure path.
- **Integration tests for all routes.** Every route must have at least one integration test that exercises the full HTTP stack (not just the service in isolation).
- **Tests must not depend on external services.** Unit tests for services use in-memory data. Integration tests may use a test database but must not call third-party APIs.
- **Test file location:** co-located with the module under test, using the `.test.ts` suffix (e.g., `taskService.test.ts` lives next to `taskService.ts`).

---

## Error Handling

- **All errors are typed.** Do not throw bare `Error` objects with a string message. Define a `AppError` class (or equivalent) that carries an HTTP status code alongside the message.
- **Routes must not leak internal errors to clients.** Catch all unhandled errors in a top-level error middleware and return a sanitized JSON response. Stack traces must never appear in API responses.
- **Validation errors return 400.** Missing required fields, invalid types, and constraint violations return HTTP 400 with a JSON body describing which field failed and why.
- **Not-found errors return 404.** When a resource does not exist, return HTTP 404 — do not return an empty 200.

---

## Naming Conventions

- **Files:** `camelCase` for TypeScript source files (e.g., `taskService.ts`, `notificationRoutes.ts`).
- **Interfaces:** `PascalCase`, no `I` prefix (e.g., `Task`, not `ITask`).
- **Functions and methods:** `camelCase` (e.g., `createTask`, `findTaskById`).
- **Constants:** `SCREAMING_SNAKE_CASE` for true constants (e.g., `MAX_TITLE_LENGTH`).
- **HTTP route paths:** `kebab-case`, plural nouns for collections (e.g., `/tasks`, `/task-assignments`).
- **Environment variables:** `SCREAMING_SNAKE_CASE` (e.g., `PORT`, `DATABASE_URL`).
