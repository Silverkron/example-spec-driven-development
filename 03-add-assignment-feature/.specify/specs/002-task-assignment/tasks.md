# Attività: Assegnazione delle Attività

**Piano:** [002-task-assignment/plan.md](./plan.md)
**Totale attività:** 8
**File modificati:** 3 (nessun nuovo file)

---

## Fase 1: Estendere i Tipi

- [x] T001 — `src/types/task.ts` — Aggiungere l'interfaccia `TaskAssignee` con i campi `userId: string` e `displayName: string`; esportarla
- [x] T002 — `src/types/task.ts` — Aggiungere `assignee?: TaskAssignee` opzionale all'interfaccia `Task` (dopo `status`, prima di `createdAt`)
- [x] T003 — `src/types/task.ts` — Aggiungere `assignee?: TaskAssignee` opzionale a `CreateTaskInput`; aggiungere `assignee?: TaskAssignee | null` a `UpdateTaskInput` (null rimuove l'assegnazione — vedi RF-04)

---

## Fase 2: Estendere i Metodi del Service

- [x] T004 — `src/services/taskService.ts` — Aggiungere un metodo privato `validateAssignee(assignee: TaskAssignee): void` a `TaskService` che lancia `AppError('assignee.userId is required', 400)` se `userId` è vuoto e `AppError('assignee.displayName is required', 400)` se `displayName` è vuoto
- [x] T005 — `src/services/taskService.ts` — Nel metodo `create()`: chiamare `validateAssignee()` se `input.assignee` è fornito; includere `assignee: input.assignee` nell'oggetto `Task` costruito (RF-02)
- [x] T006 — `src/services/taskService.ts` — Nel metodo `update()`: gestire tre casi per `assignee` — `undefined` (lasciare l'esistente invariato), `null` (eliminare la chiave `assignee` dall'attività aggiornata), `TaskAssignee` (chiamare `validateAssignee()` poi impostare il nuovo valore) (RF-03, RF-04)

---

## Fase 3: Verificare il Passthrough delle Route

- [x] T007 — `src/routes/tasks.ts` — Nel handler `POST /`, aggiungere `assignee: req.body.assignee` all'oggetto `CreateTaskInput` passato a `service.create()`
- [x] T008 — `src/routes/tasks.ts` — Nel handler `PATCH /:id`, aggiungere `assignee: req.body.assignee` all'oggetto `UpdateTaskInput` passato a `service.update()` (gestisce trasparentemente i valori `undefined`, `null` e `TaskAssignee`)

---

## Note

- T001–T003 devono essere completate prima di T004–T006 (il service importa i tipi aggiornati).
- T004–T006 devono essere completate prima di T007–T008 (TypeScript verificherà che il passthrough delle route compili rispetto ai tipi di input aggiornati).
- T006 richiede una gestione attenta della distinzione `null` vs `undefined` in JavaScript:
  - `req.body.assignee === undefined` significa che il campo non è stato inviato — non cambiare l'assignee esistente.
  - `req.body.assignee === null` significa che il campo è stato impostato esplicitamente a null — rimuovere l'assignee.
  - Usa `'assignee' in req.body` o controlla esplicitamente `null` nel service, non nel route handler.
- Dopo T003, esegui la test suite esistente per confermare che non siano stati introdotti errori di compilazione TypeScript. Tutti i test esistenti devono passare prima che inizi T004 (RNF-01 dalla spec).
- Questa feature non aggiunge nuove route e nessun nuovo file. Se senti l'impulso di creare un nuovo file, rileggi la sezione Considerazioni di Integrazione della spec.
