/**
 * Task route handlers — updated version for spec 002-task-assignment.
 *
 * CHANGE FROM SCENARIO 1: This file has minimal changes. The route handlers
 * now forward `req.body.assignee` to the service input types. No validation
 * logic was added here — all assignment validation is in TaskService.
 *
 * Changes are marked with "// NEW" comments.
 *
 * See spec: .specify/specs/002-task-assignment/spec.md
 * See plan: .specify/specs/002-task-assignment/plan.md — Phase 3
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { TaskService, AppError } from '../services/taskService.js';
import type { CreateTaskInput, UpdateTaskInput } from '../types/assignment.js';

export function createTaskRouter(service: TaskService): Router {
  const router = Router();

  /**
   * POST /tasks
   * CHANGED: CreateTaskInput now includes optional assignee field (T007).
   */
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: CreateTaskInput = {
        title: req.body.title,
        description: req.body.description,
        assignee: req.body.assignee, // NEW — FR-02: forward assignee if provided
      };
      const task = service.create(input);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks — unchanged.
   */
  router.get('/', (_req: Request, res: Response, next: NextFunction) => {
    try {
      const tasks = service.findAll();
      res.status(200).json(tasks);
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks/:id — unchanged.
   * The response now includes assignee when set (FR-06), but the handler itself
   * doesn't change — it simply returns whatever the service returns.
   */
  router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = service.findById(req.params.id);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  });

  /**
   * PATCH /tasks/:id
   * CHANGED: UpdateTaskInput now includes optional assignee field (T008).
   * Passing req.body.assignee handles all three cases transparently:
   *   - undefined (field absent): do not change assignee
   *   - null (field set to null): clear assignee
   *   - object: set or replace assignee
   */
  router.patch('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: UpdateTaskInput = {
        title: req.body.title,
        description: req.body.description,
        status: req.body.status,
        assignee: req.body.assignee, // NEW — FR-03, FR-04: forward assignee (null or object)
      };
      const task = service.update(req.params.id, input);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  });

  /**
   * DELETE /tasks/:id — unchanged.
   */
  router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      service.delete(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
