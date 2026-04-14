/**
 * Task domain types for the Taskly API.
 *
 * These interfaces are the source of truth for the Task entity across all
 * layers of the application (routes, services, tests).
 *
 * See spec: .specify/specs/001-task-api/spec.md
 * See plan: .specify/specs/001-task-api/plan.md — Data Model section
 */

// Implements FR-03: valid task statuses (see spec.md)
export type TaskStatus = 'todo' | 'in-progress' | 'done';

// Implements FR-01, FR-03, FR-07, FR-08 (see spec.md)
export interface Task {
  id: string;            // UUID — assigned on creation, never changes (FR-08)
  title: string;         // non-empty string (FR-01)
  description?: string;  // optional free text (FR-01)
  status: TaskStatus;    // defaults to 'todo' on creation (FR-03)
  createdAt: string;     // ISO 8601 timestamp (FR-07)
  updatedAt: string;     // ISO 8601 timestamp, updated on every PATCH (FR-07)
}

// Input shape for POST /tasks — title required, description optional (FR-01)
export interface CreateTaskInput {
  title: string;
  description?: string;
}

// Input shape for PATCH /tasks/:id — all fields optional (FR-05)
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
}
