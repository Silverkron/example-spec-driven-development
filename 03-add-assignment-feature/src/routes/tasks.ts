/**
 * Route handler delle attività — versione aggiornata per la spec 002-task-assignment.
 *
 * MODIFICA RISPETTO ALLO SCENARIO 1: Questo file ha modifiche minime. I route handler
 * ora inoltrano `req.body.assignee` ai tipi di input del service. Nessuna logica di
 * validazione aggiunta qui — tutta la validazione dell'assegnazione è in TaskService.
 *
 * Le modifiche sono segnate con commenti "// NUOVO".
 *
 * Spec: .specify/specs/002-task-assignment/spec.md
 * Piano: .specify/specs/002-task-assignment/plan.md — Fase 3
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { TaskService, AppError } from '../services/taskService.js';
import type { CreateTaskInput, UpdateTaskInput } from '../types/assignment.js';

export function createTaskRouter(service: TaskService): Router {
  const router = Router();

  /**
   * POST /tasks
   * MODIFICATO: CreateTaskInput ora include il campo assignee opzionale (T007).
   */
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: CreateTaskInput = {
        title: req.body.title,
        description: req.body.description,
        assignee: req.body.assignee, // NUOVO — RF-02: inoltra assignee se fornito
      };
      const task = service.create(input);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks — invariato.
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
   * GET /tasks/:id — invariato.
   * La risposta ora include assignee quando impostato (RF-06), ma il handler stesso
   * non cambia — restituisce semplicemente qualsiasi cosa restituisca il service.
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
   * MODIFICATO: UpdateTaskInput ora include il campo assignee opzionale (T008).
   * Passare req.body.assignee gestisce trasparentemente tutti e tre i casi:
   *   - undefined (campo assente): non cambiare l'assignee
   *   - null (campo impostato a null): rimuovere l'assignee
   *   - oggetto: impostare o sostituire l'assignee
   */
  router.patch('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: UpdateTaskInput = {
        title: req.body.title,
        description: req.body.description,
        status: req.body.status,
        assignee: req.body.assignee, // NUOVO — RF-03, RF-04: inoltra assignee (null o oggetto)
      };
      const task = service.update(req.params.id, input);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  });

  /**
   * DELETE /tasks/:id — invariato.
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
