/**
 * Route handler delle attività.
 *
 * Responsabilità: analizzare le richieste HTTP, chiamare TaskService, restituire le risposte HTTP.
 * Nessuna logica di business qui — tutta la validazione e la manipolazione dei dati è in TaskService.
 *
 * Constitution: "Le route gestiscono HTTP, i service gestiscono la logica di business."
 * Piano: .specify/specs/001-task-api/plan.md — sezione Contratti API
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { TaskService, AppError } from '../services/taskService.js';
import type { CreateTaskInput, UpdateTaskInput } from '../types/task.js';

export function createTaskRouter(service: TaskService): Router {
  const router = Router();

  /**
   * POST /tasks
   * Crea una nuova attività.
   * Vedi spec CA-01, CA-02
   */
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: CreateTaskInput = {
        title: req.body.title,
        description: req.body.description,
      };
      const task = service.create(input);
      res.status(201).json(task); // CA-01: 201 con l'attività creata
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks
   * Elenca tutte le attività.
   * Vedi spec CA-03
   */
  router.get('/', (_req: Request, res: Response, next: NextFunction) => {
    try {
      const tasks = service.findAll();
      res.status(200).json(tasks); // CA-03: 200 con array (array vuoto se non ne esistono)
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /tasks/:id
   * Recupera una singola attività tramite ID.
   * Vedi spec CA-04, CA-05
   */
  router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = service.findById(req.params.id);
      res.status(200).json(task); // CA-04: 200 con l'attività
    } catch (err) {
      next(err); // CA-05: AppError(404) gestita dal middleware degli errori
    }
  });

  /**
   * PATCH /tasks/:id
   * Aggiorna il titolo, la descrizione e/o lo stato di un'attività.
   * Vedi spec CA-06, CA-07
   */
  router.patch('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: UpdateTaskInput = {
        title: req.body.title,
        description: req.body.description,
        status: req.body.status,
      };
      const task = service.update(req.params.id, input);
      res.status(200).json(task); // CA-06: 200 con l'attività aggiornata
    } catch (err) {
      next(err); // CA-07: AppError(400) per stato non valido gestita dal middleware degli errori
    }
  });

  /**
   * DELETE /tasks/:id
   * Elimina un'attività.
   * Vedi spec CA-08, CA-09
   */
  router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      service.delete(req.params.id);
      res.status(204).send(); // CA-08: 204 No Content
    } catch (err) {
      next(err); // CA-09: AppError(404) gestita dal middleware degli errori
    }
  });

  return router;
}
