/**
 * Task route handlers.
 *
 * Responsibility: parse HTTP requests, call TaskService, return HTTP responses.
 * No business logic here — all validation and data manipulation is in TaskService.
 *
 * Constitution: "Routes handle HTTP, services handle business logic."
 * See plan: .specify/specs/001-task-api/plan.md — API Contracts section
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { TaskService, AppError } from '../services/taskService.js';
import type { CreateTaskInput, UpdateTaskInput } from '../types/task.js';

export function createTaskRouter(service: TaskService): Router {
  const router = Router();

  /**
   * POST /tasks
   * Create a new task.
   * See spec AC-01, AC-02
   */
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: CreateTaskInput = {
        title: req.body.title,
        description: req.body.description,
      };
      const task = service.create(input);
      res.status(201).json(task); // AC-01: 201 with created task
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks
   * List all tasks.
   * See spec AC-03
   */
  router.get('/', (_req: Request, res: Response, next: NextFunction) => {
    try {
      const tasks = service.findAll();
      res.status(200).json(tasks); // AC-03: 200 with array (empty array if none)
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks/:id
   * Get a single task by ID.
   * See spec AC-04, AC-05
   */
  router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = service.findById(req.params.id);
      res.status(200).json(task); // AC-04: 200 with task
    } catch (err) {
      next(err); // AC-05: AppError(404) handled by error middleware
    }
  });

  /**
   * PATCH /tasks/:id
   * Update a task's title, description, and/or status.
   * See spec AC-06, AC-07
   */
  router.patch('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: UpdateTaskInput = {
        title: req.body.title,
        description: req.body.description,
        status: req.body.status,
      };
      const task = service.update(req.params.id, input);
      res.status(200).json(task); // AC-06: 200 with updated task
    } catch (err) {
      next(err); // AC-07: AppError(400) for invalid status handled by error middleware
    }
  });

  /**
   * DELETE /tasks/:id
   * Delete a task.
   * See spec AC-08, AC-09
   */
  router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      service.delete(req.params.id);
      res.status(204).send(); // AC-08: 204 No Content
    } catch (err) {
      next(err); // AC-09: AppError(404) handled by error middleware
    }
  });

  return router;
}
