/**
 * Task assignment types — added as part of spec 002-task-assignment.
 *
 * CHANGE FROM SCENARIO 1: This file is new. It defines the TaskAssignee
 * interface and the updated Task, CreateTaskInput, and UpdateTaskInput
 * interfaces that include the optional assignee field.
 *
 * The original types/task.ts from Scenario 1 is extended here to show the
 * diff clearly. In a real project, these changes would be applied directly
 * to the existing types/task.ts file.
 *
 * See spec: .specify/specs/002-task-assignment/spec.md — FR-01 through FR-08
 * See plan: .specify/specs/002-task-assignment/plan.md — Data Model section
 */

// ─── Unchanged from Scenario 1 ───────────────────────────────────────────────

export type TaskStatus = 'todo' | 'in-progress' | 'done';

// ─── New in Scenario 2 (002-task-assignment) ─────────────────────────────────

/**
 * Assignee information attached to a task.
 * Implements FR-01: an assignee has a userId and a displayName.
 */
export interface TaskAssignee {
  userId: string;
  displayName: string;
}

// ─── Extended from Scenario 1 ────────────────────────────────────────────────

/**
 * Full task entity.
 * CHANGE: Added optional `assignee?: TaskAssignee` field.
 * All other fields are unchanged — backward compatibility is preserved (NFR-01).
 */
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: TaskAssignee;  // NEW — FR-01, FR-06: present when set, omitted otherwise
  createdAt: string;
  updatedAt: string;
}

/**
 * Input for POST /tasks.
 * CHANGE: Added optional `assignee?: TaskAssignee` field (FR-02).
 */
export interface CreateTaskInput {
  title: string;
  description?: string;
  assignee?: TaskAssignee;  // NEW — FR-02
}

/**
 * Input for PATCH /tasks/:id.
 * CHANGE: Added optional `assignee?: TaskAssignee | null` field.
 *   - undefined (absent): do not change the existing assignee
 *   - null (explicit): clear the existing assignee (FR-04)
 *   - TaskAssignee: set or replace the assignee (FR-03)
 */
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assignee?: TaskAssignee | null;  // NEW — FR-03, FR-04
}
