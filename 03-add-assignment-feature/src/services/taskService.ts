/**
 * TaskService — extended version for spec 002-task-assignment.
 *
 * CHANGE FROM SCENARIO 1: This file is the updated version of
 * 01-task-api-server/src/services/taskService.ts. Changes are marked with
 * "// NEW" or "// CHANGED" comments and reference the relevant spec requirement.
 *
 * Summary of changes:
 *   - Added private `validateAssignee()` method (T004)
 *   - `create()` now accepts and stores `input.assignee` (T005)
 *   - `update()` handles undefined/null/TaskAssignee for the assignee field (T006)
 *
 * All other methods (findAll, findById, delete) are unchanged.
 *
 * See spec: .specify/specs/002-task-assignment/spec.md
 * See plan: .specify/specs/002-task-assignment/plan.md — Phase 2
 */

import crypto from 'crypto';
import type {
  Task,
  TaskStatus,
  TaskAssignee,
  CreateTaskInput,
  UpdateTaskInput,
} from '../types/assignment.js';

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

const VALID_STATUSES: TaskStatus[] = ['todo', 'in-progress', 'done'];

export class TaskService {
  private readonly store = new Map<string, Task>();

  /**
   * Create a new task, optionally with an assignee.
   * CHANGED: now handles input.assignee — validates it if present and stores it on the task.
   * Implements FR-01, FR-02, FR-07 from 002-task-assignment/spec.md
   */
  create(input: CreateTaskInput): Task {
    if (!input.title || input.title.trim() === '') {
      throw new AppError('title is required', 400);
    }

    // NEW — FR-02, FR-07: validate assignee structure if provided
    if (input.assignee !== undefined) {
      this.validateAssignee(input.assignee);
    }

    const now = new Date().toISOString();

    const task: Task = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description,
      // NEW — FR-01, FR-05: only include assignee if provided; omit entirely otherwise
      ...(input.assignee !== undefined ? { assignee: input.assignee } : {}),
      status: 'todo',
      createdAt: now,
      updatedAt: now,
    };

    this.store.set(task.id, task);
    return task;
  }

  findAll(): Task[] {
    return Array.from(this.store.values());
  }

  findById(id: string): Task {
    const task = this.store.get(id);
    if (!task) {
      throw new AppError('Task not found', 404);
    }
    return task;
  }

  /**
   * Update a task's title, description, status, and/or assignee.
   * CHANGED: now handles three cases for the assignee field:
   *   - undefined: no assignee change (existing behavior preserved — backward compat)
   *   - null: clear the assignee (FR-04)
   *   - TaskAssignee: set or replace the assignee (FR-03)
   *
   * Implements FR-03, FR-04, FR-07, FR-08 from 002-task-assignment/spec.md
   */
  update(id: string, input: UpdateTaskInput): Task {
    const task = this.findById(id);

    if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
      throw new AppError(
        `status must be one of: ${VALID_STATUSES.join(', ')}`,
        400,
      );
    }

    // NEW — FR-07: validate assignee structure if a non-null value is provided
    if (input.assignee !== undefined && input.assignee !== null) {
      this.validateAssignee(input.assignee);
    }

    // Build the updated task, applying only the fields present in the input.
    // The assignee field requires explicit three-way handling.
    const assigneeUpdate: { assignee?: TaskAssignee } =
      input.assignee === null
        ? {} // FR-04: null means clear — produce an object without assignee
        : input.assignee !== undefined
          ? { assignee: input.assignee } // FR-03: set or replace
          : task.assignee !== undefined   // undefined means no change — preserve existing
            ? { assignee: task.assignee }
            : {};

    const updated: Task = {
      ...task,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...assigneeUpdate, // NEW — handles all three assignee cases
      updatedAt: new Date().toISOString(), // FR-08: assignment changes update updatedAt
    };

    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): void {
    this.findById(id);
    this.store.delete(id);
  }

  /**
   * NEW — Validate that a TaskAssignee has both required fields.
   * Implements FR-07: reject assignee objects missing userId or displayName.
   * Private because validation is an internal concern — callers see AppError(400).
   */
  private validateAssignee(assignee: TaskAssignee): void {
    if (!assignee.userId || assignee.userId.trim() === '') {
      throw new AppError('assignee.userId is required', 400);
    }
    if (!assignee.displayName || assignee.displayName.trim() === '') {
      throw new AppError('assignee.displayName is required', 400);
    }
  }
}
