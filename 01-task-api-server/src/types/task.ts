/**
 * Tipi di dominio Task per le API Taskly.
 *
 * Queste interfacce sono la fonte di verità per l'entità Task in tutti i
 * livelli dell'applicazione (route, service, test).
 *
 * Spec: .specify/specs/001-task-api/spec.md
 * Piano: .specify/specs/001-task-api/plan.md — sezione Modello dei Dati
 */

// Implementa RF-03: stati validi di un'attività (vedi spec.md)
export type TaskStatus = 'todo' | 'in-progress' | 'done';

// Implementa RF-01, RF-03, RF-07, RF-08 (vedi spec.md)
export interface Task {
  id: string;            // UUID — assegnato alla creazione, non cambia mai (RF-08)
  title: string;         // stringa non vuota (RF-01)
  description?: string;  // testo libero opzionale (RF-01)
  status: TaskStatus;    // default 'todo' alla creazione (RF-03)
  createdAt: string;     // timestamp ISO 8601 (RF-07)
  updatedAt: string;     // timestamp ISO 8601, aggiornato ad ogni PATCH (RF-07)
}

// Forma dell'input per POST /tasks — title obbligatorio, description opzionale (RF-01)
export interface CreateTaskInput {
  title: string;
  description?: string;
}

// Forma dell'input per PATCH /tasks/:id — tutti i campi opzionali (RF-05)
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
}
