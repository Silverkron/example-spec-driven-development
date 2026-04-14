/**
 * TaskService — logica di business e storage in memoria per le attività.
 *
 * Tutta la logica di validazione, le condizioni di errore e la manipolazione
 * dei dati vivono qui. I route handler non devono contenere logica di business
 * — delegano a questo service.
 *
 * Constitution: "Le route gestiscono HTTP, i service gestiscono la logica di business."
 * Piano: .specify/specs/001-task-api/plan.md — Fase 2
 */

import crypto from 'crypto';
import type { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from '../types/task.js';

/**
 * Errore applicativo tipizzato.
 *
 * Constitution: "Tutti gli errori sono tipizzati — non lanciare oggetti Error semplici."
 * Porta un codice di stato HTTP affinché i route handler e il middleware di gestione
 * degli errori possano rispondere correttamente senza ispezionare il messaggio di errore.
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
  // Store in memoria — con chiave l'ID dell'attività.
  // RNF-04: nessuna dipendenza esterna richiesta per lo sviluppo locale.
  private readonly store = new Map<string, Task>();

  /**
   * Crea una nuova attività.
   * Implementa RF-01, RF-03, RF-07, RF-08, RF-09 (vedi spec.md)
   */
  create(input: CreateTaskInput): Task {
    // RF-09: rifiuta le richieste con campi obbligatori mancanti
    if (!input.title || input.title.trim() === '') {
      throw new AppError('title is required', 400);
    }

    const now = new Date().toISOString();

    const task: Task = {
      id: crypto.randomUUID(),       // RF-08: identificatore univoco e persistente
      title: input.title.trim(),
      description: input.description,
      status: 'todo',                // RF-03: le nuove attività hanno default 'todo'
      createdAt: now,                // RF-07
      updatedAt: now,                // RF-07
    };

    this.store.set(task.id, task);
    return task;
  }

  /**
   * Restituisce tutte le attività come array.
   * Implementa RF-02 (vedi spec.md)
   */
  findAll(): Task[] {
    return Array.from(this.store.values());
  }

  /**
   * Restituisce una singola attività tramite ID.
   * Implementa RF-04, RF-10 (vedi spec.md)
   */
  findById(id: string): Task {
    const task = this.store.get(id);
    if (!task) {
      // RF-10: le richieste "non trovato" devono restituire un errore chiaro
      // Constitution: gli errori "non trovato" restituiscono 404
      throw new AppError('Task not found', 404);
    }
    return task;
  }

  /**
   * Aggiorna il titolo, la descrizione e/o lo stato di un'attività.
   * Implementa RF-05, RF-09, RF-10 (vedi spec.md)
   */
  update(id: string, input: UpdateTaskInput): Task {
    const task = this.findById(id); // lancia 404 se non trovata (RF-10)

    // RF-09: rifiuta valori di stato non validi
    if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
      throw new AppError(
        `status must be one of: ${VALID_STATUSES.join(', ')}`,
        400,
      );
    }

    // RF-05: aggiorna solo i campi presenti nella richiesta
    const updated: Task = {
      ...task,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      updatedAt: new Date().toISOString(), // RF-07
    };

    this.store.set(id, updated);
    return updated;
  }

  /**
   * Elimina un'attività tramite ID.
   * Implementa RF-06, RF-10 (vedi spec.md)
   */
  delete(id: string): void {
    this.findById(id); // lancia 404 se non trovata (RF-10)
    this.store.delete(id);
  }
}
