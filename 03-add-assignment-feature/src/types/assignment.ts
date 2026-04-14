/**
 * Tipi di assegnazione delle attività — aggiunti come parte della spec 002-task-assignment.
 *
 * MODIFICA RISPETTO ALLO SCENARIO 1: Questo file è nuovo. Definisce l'interfaccia TaskAssignee
 * e le interfacce aggiornate Task, CreateTaskInput e UpdateTaskInput
 * che includono il campo assignee opzionale.
 *
 * Il types/task.ts originale dello Scenario 1 viene esteso qui per mostrare
 * il diff chiaramente. In un progetto reale, questi cambiamenti verrebbero applicati
 * direttamente al file types/task.ts esistente.
 *
 * Spec: .specify/specs/002-task-assignment/spec.md — RF-01 fino a RF-08
 * Piano: .specify/specs/002-task-assignment/plan.md — sezione Modello dei Dati
 */

// ─── Invariato rispetto allo Scenario 1 ──────────────────────────────────────

export type TaskStatus = 'todo' | 'in-progress' | 'done';

// ─── Nuovo nello Scenario 3 (002-task-assignment) ────────────────────────────

/**
 * Informazioni sull'assegnatario associate a un'attività.
 * Implementa RF-01: un assegnatario ha un userId e un displayName.
 */
export interface TaskAssignee {
  userId: string;
  displayName: string;
}

// ─── Esteso rispetto allo Scenario 1 ─────────────────────────────────────────

/**
 * Entità attività completa.
 * MODIFICA: Aggiunto campo opzionale `assignee?: TaskAssignee`.
 * Tutti gli altri campi sono invariati — la compatibilità con le versioni precedenti è preservata (RNF-01).
 */
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: TaskAssignee;  // NUOVO — RF-01, RF-06: presente quando impostato, omesso altrimenti
  createdAt: string;
  updatedAt: string;
}

/**
 * Input per POST /tasks.
 * MODIFICA: Aggiunto campo opzionale `assignee?: TaskAssignee` (RF-02).
 */
export interface CreateTaskInput {
  title: string;
  description?: string;
  assignee?: TaskAssignee;  // NUOVO — RF-02
}

/**
 * Input per PATCH /tasks/:id.
 * MODIFICA: Aggiunto campo opzionale `assignee?: TaskAssignee | null`.
 *   - undefined (assente): non cambiare l'assignee esistente
 *   - null (esplicito): rimuovere l'assignee esistente (RF-04)
 *   - TaskAssignee: impostare o sostituire l'assignee (RF-03)
 */
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assignee?: TaskAssignee | null;  // NUOVO — RF-03, RF-04
}
