/**
 * TaskService — business logic and in-memory storage for tasks.
 *
 * All validation rules, error conditions, and data manipulation live here.
 * Route handlers must not contain business logic — they delegate to this service.
 *
 * Constitution: "Routes handle HTTP, services handle business logic."
 * See plan: .specify/specs/001-task-api/plan.md — Phase 2
 */

import crypto from 'crypto';
import type { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from '../types/task.js';

/**
 * Typed application error.
 *
 * Constitution: "All errors are typed — do not throw bare Error objects."
 * Carries an HTTP status code so route handlers and error middleware can
 * respond correctly without inspecting the error message.
 */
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
  // In-memory store — keyed by task ID.
  // NFR-04: no external dependencies required for local development.
  private readonly store = new Map<string, Task>();

  /**
   * Create a new task.
   * Implements FR-01, FR-03, FR-07, FR-08, FR-09 (see spec.md)
   */
  create(input: CreateTaskInput): Task {
    // FR-09: reject requests with missing required fields
    if (!input.title || input.title.trim() === '') {
      throw new AppError('title is required', 400);
    }

    const now = new Date().toISOString();

    const task: Task = {
      id: crypto.randomUUID(),       // FR-08: unique, persistent identifier
      title: input.title.trim(),
      description: input.description,
      status: 'todo',                // FR-03: new tasks default to 'todo'
      createdAt: now,                // FR-07
      updatedAt: now,                // FR-07
    };

    this.store.set(task.id, task);
    return task;
  }

  /**
   * Return all tasks as an array.
   * Implements FR-02 (see spec.md)
   */
  findAll(): Task[] {
    return Array.from(this.store.values());
  }

  /**
   * Return a single task by ID.
   * Implements FR-04, FR-10 (see spec.md)
   */
  findById(id: string): Task {
    const task = this.store.get(id);
    if (!task) {
      // FR-10: not-found requests must return a clear error
      // Constitution: not-found errors return 404
      throw new AppError('Task not found', 404);
    }
    return task;
  }

  /**
   * Update a task's title, description, and/or status.
   * Implements FR-05, FR-09, FR-10 (see spec.md)
   */
  update(id: string, input: UpdateTaskInput): Task {
    const task = this.findById(id); // throws 404 if not found (FR-10)

    // FR-09: reject invalid status values
    if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
      throw new AppError(
        `status must be one of: ${VALID_STATUSES.join(', ')}`,
        400,
      );
    }

    // FR-05: only update the fields present in the request
    const updated: Task = {
      ...task,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      updatedAt: new Date().toISOString(), // FR-07
    };

    this.store.set(id, updated);
    return updated;
  }

  /**
   * Delete a task by ID.
   * Implements FR-06, FR-10 (see spec.md)
   */
  delete(id: string): void {
    this.findById(id); // throws 404 if not found (FR-10)
    this.store.delete(id);
  }
}
