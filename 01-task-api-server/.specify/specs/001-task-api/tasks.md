# Attività: Taskly REST API Server

**Piano:** [001-task-api/plan.md](./plan.md)
**Totale attività:** 12

---

## Fase 1: Tipi e Interfacce

- [x] T001 — `src/types/task.ts` — Definire il tipo union `TaskStatus` (`'todo' | 'in-progress' | 'done'`)
- [x] T002 — `src/types/task.ts` — Definire l'interfaccia `Task` con tutti i campi: `id`, `title`, `description`, `status`, `createdAt`, `updatedAt`
- [x] T003 — `src/types/task.ts` — Definire le interfacce `CreateTaskInput` e `UpdateTaskInput`

---

## Fase 2: Layer Service

- [x] T004 — `src/services/taskService.ts` — Definire la classe `AppError` con i campi `message` e `statusCode`; esportarla per uso nei route handler
- [x] T005 — `src/services/taskService.ts` — Implementare la classe `TaskService` con uno store in memoria `Map<string, Task>` e il metodo `create(input: CreateTaskInput): Task` che valida che il titolo non sia vuoto e assegna `id`, `status`, `createdAt`, `updatedAt`
- [x] T006 — `src/services/taskService.ts` — Implementare il metodo `findAll(): Task[]` che restituisce tutte le attività come array
- [x] T007 — `src/services/taskService.ts` — Implementare il metodo `findById(id: string): Task` che lancia `AppError(404)` quando l'attività non esiste
- [x] T008 — `src/services/taskService.ts` — Implementare il metodo `update(id: string, input: UpdateTaskInput): Task` che valida che lo status sia un `TaskStatus` valido se fornito, unisce solo i campi presenti e aggiorna `updatedAt`
- [x] T009 — `src/services/taskService.ts` — Implementare il metodo `delete(id: string): void` che lancia `AppError(404)` quando l'attività non esiste

---

## Fase 3: Route Handler

- [x] T010 — `src/routes/tasks.ts` — Implementare tutti e cinque i route handler (`POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`) usando un Express Router; ogni handler chiama il metodo appropriato di `TaskService` e mappa `AppError` alla risposta HTTP corretta

---

## Fase 4: Collegamento del Server

- [x] T011 — `src/server.ts` — Creare l'app Express, applicare il middleware di parsing JSON, montare il router delle attività su `/tasks`, e registrare un middleware globale di gestione degli errori che serializza le istanze di `AppError` come risposte JSON `{ "error": string }`
- [x] T012 — `src/server.ts` — Avviare il listener HTTP su `process.env.PORT` (con default a `3000`) e registrare l'indirizzo in ascolto su stdout

---

## Note

- T001–T003 devono essere completate prima di T004–T009 (i tipi sono importati dal service).
- T004–T009 devono essere completate prima di T010 (le route importano il service e `AppError`).
- T010 deve essere completata prima di T011–T012 (il server importa il router).
- T004 (`AppError`) dovrebbe essere definita prima all'interno della Fase 2, poiché tutti gli altri metodi del service dipendono da essa per il lancio degli errori.
- Lo store in memoria in T005 è stato a livello di modulo all'interno di `TaskService`. Per i unit test, istanzia un nuovo `TaskService` nel blocco `beforeEach` di ogni test per evitare che lo stato si trasferisca tra i test.
