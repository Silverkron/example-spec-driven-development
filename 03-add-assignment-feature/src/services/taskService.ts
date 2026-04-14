/**
 * TaskService — versione estesa per la spec 002-task-assignment.
 *
 * MODIFICA RISPETTO ALLO SCENARIO 1: Questo file è la versione aggiornata di
 * 01-task-api-server/src/services/taskService.ts. Le modifiche sono segnate con
 * commenti "// NUOVO" o "// MODIFICATO" e fanno riferimento al requisito spec pertinente.
 *
 * Riepilogo delle modifiche:
 *   - Aggiunto metodo privato `validateAssignee()` (T004)
 *   - `create()` ora accetta e memorizza `input.assignee` (T005)
 *   - `update()` gestisce undefined/null/TaskAssignee per il campo assignee (T006)
 *
 * Tutti gli altri metodi (findAll, findById, delete) sono invariati.
 *
 * Spec: .specify/specs/002-task-assignment/spec.md
 * Piano: .specify/specs/002-task-assignment/plan.md — Fase 2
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
   * Crea una nuova attività, opzionalmente con un assegnatario.
   * MODIFICATO: ora gestisce input.assignee — lo valida se presente e lo memorizza sull'attività.
   * Implementa RF-01, RF-02, RF-07 da 002-task-assignment/spec.md
   */
  create(input: CreateTaskInput): Task {
    if (!input.title || input.title.trim() === '') {
      throw new AppError('title is required', 400);
    }

    // NUOVO — RF-02, RF-07: valida la struttura dell'assignee se fornita
    if (input.assignee !== undefined) {
      this.validateAssignee(input.assignee);
    }

    const now = new Date().toISOString();

    const task: Task = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description,
      // NUOVO — RF-01, RF-05: includi assignee solo se fornito; ometti completamente altrimenti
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
   * Aggiorna il titolo, la descrizione, lo stato e/o l'assegnatario di un'attività.
   * MODIFICATO: ora gestisce tre casi per il campo assignee:
   *   - undefined: nessun cambiamento dell'assignee (comportamento esistente preservato — compatibilità)
   *   - null: rimuove l'assignee (RF-04)
   *   - TaskAssignee: imposta o sostituisce l'assignee (RF-03)
   *
   * Implementa RF-03, RF-04, RF-07, RF-08 da 002-task-assignment/spec.md
   */
  update(id: string, input: UpdateTaskInput): Task {
    const task = this.findById(id);

    if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
      throw new AppError(
        `status must be one of: ${VALID_STATUSES.join(', ')}`,
        400,
      );
    }

    // NUOVO — RF-07: valida la struttura dell'assignee se viene fornito un valore non-null
    if (input.assignee !== undefined && input.assignee !== null) {
      this.validateAssignee(input.assignee);
    }

    // Costruisce l'attività aggiornata, applicando solo i campi presenti nell'input.
    // Il campo assignee richiede una gestione esplicita a tre vie.
    const assigneeUpdate: { assignee?: TaskAssignee } =
      input.assignee === null
        ? {} // RF-04: null significa rimuovi — produce un oggetto senza assignee
        : input.assignee !== undefined
          ? { assignee: input.assignee } // RF-03: imposta o sostituisce
          : task.assignee !== undefined   // undefined significa nessun cambiamento — preserva l'esistente
            ? { assignee: task.assignee }
            : {};

    const updated: Task = {
      ...task,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...assigneeUpdate, // NUOVO — gestisce tutti e tre i casi dell'assignee
      updatedAt: new Date().toISOString(), // RF-08: i cambiamenti di assegnazione aggiornano updatedAt
    };

    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): void {
    this.findById(id);
    this.store.delete(id);
  }

  /**
   * NUOVO — Valida che un TaskAssignee abbia entrambi i campi obbligatori.
   * Implementa RF-07: rifiuta gli oggetti assignee privi di userId o displayName.
   * Privato perché la validazione è una responsabilità interna — i chiamanti vedono AppError(400).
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
