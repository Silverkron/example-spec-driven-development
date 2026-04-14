# Piano: Assegnazione delle Attività

**Spec:** [002-task-assignment/spec.md](./spec.md)
**Stato:** Approvato
**Estende:** [piano 001-task-api](../../../../01-task-api-server/.specify/specs/001-task-api/plan.md)

---

## Contesto Tecnico

Nessun cambiamento allo stack esistente. Questo piano modifica tre file nell'API delle attività esistente:

- **Runtime:** Node.js 20 LTS (invariato)
- **Linguaggio:** TypeScript 5.x, strict mode (invariato)
- **Framework HTTP:** Express 4.x (invariato)
- **Storage:** `Map<string, Task>` in memoria (invariato)

Lo scope di questo piano è deliberatamente ristretto: aggiungere il campo `assignee` ai tipi, gestirlo nel service, e verificare che i route handler lo inoltrino già correttamente. Non sono richiesti nuovi file.

---

## Panoramica Architetturale

Nessun cambiamento architetturale. La struttura a tre livelli esistente (types → service → routes) gestisce la feature di assegnazione senza modifiche. Il cambiamento è **guidato dal modello dei dati**: estendere l'interfaccia `Task` scorre naturalmente attraverso i livelli.

```
PATCH /tasks/:id  { assignee: { userId: "u1", displayName: "Alice" } }
    ↓
routes/tasks.ts          ← invariato: già inoltra req.body ai tipi di input del service
    ↓
services/taskService.ts  ← esteso: valida e unisce l'assignee in update()
    ↓
types/task.ts            ← esteso: interfaccia TaskAssignee, assignee? su Task
```

---

## Modello dei Dati

I cambiamenti sono **solo additivi**. Le interfacce esistenti `Task`, `CreateTaskInput` e `UpdateTaskInput` vengono estese — non sostituite.

```typescript
// Nuova interfaccia — aggiunta a src/types/task.ts
interface TaskAssignee {
  userId: string;
  displayName: string;
}

// Estesa — campo assignee aggiunto (opzionale)
interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: TaskAssignee;  // NUOVO — RF-01
  createdAt: string;
  updatedAt: string;
}

// Estesa — campo assignee aggiunto (opzionale)
interface CreateTaskInput {
  title: string;
  description?: string;
  assignee?: TaskAssignee;  // NUOVO — RF-02
}

// Estesa — campo assignee aggiunto (opzionale, null per rimuovere)
interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assignee?: TaskAssignee | null;  // NUOVO — RF-03, RF-04: null rimuove l'assegnazione
}
```

Il campo `assignee` in `UpdateTaskInput` è tipizzato come `TaskAssignee | null` invece di solo `TaskAssignee | undefined`. Questa distinzione è importante:
- `undefined` (campo assente dalla richiesta): non cambiare l'assignee esistente.
- `null` (campo impostato esplicitamente a null): rimuovere l'assignee esistente.
- `TaskAssignee` (campo presente con un valore): impostare o sostituire l'assignee.

---

## Contratti API

Solo gli endpoint `POST /tasks` e `PATCH /tasks/:id` sono interessati. I loro percorsi, metodi e codici di stato di successo non cambiano. L'unico cambiamento è l'aggiunta di un campo `assignee` opzionale nel corpo delle richieste e risposte.

### Creare un'attività (esteso)

| | |
|---|---|
| **Metodo** | `POST` |
| **Percorso** | `/tasks` |
| **Corpo richiesta** | `{ "title": "string", "description"?: "string", "assignee"?: { "userId": "string", "displayName": "string" } }` |
| **Risposta successo** | `201 Created` — oggetto `Task` completo, ora includendo `assignee` se uno è stato fornito |
| **Nuovo caso di errore** | `400 Bad Request` — oggetto `assignee` fornito ma mancante di `userId` o `displayName` |
| **Compatibilità** | Le richieste senza `assignee` si comportano in modo identico a prima — la risposta non include il campo `assignee` |

### Aggiornare un'attività (esteso)

| | |
|---|---|
| **Metodo** | `PATCH` |
| **Percorso** | `/tasks/:id` |
| **Corpo richiesta** | Qualsiasi sottoinsieme di `{ "title": string, "description": string, "status": TaskStatus, "assignee": TaskAssignee \| null }` |
| **Risposta successo** | `200 OK` — oggetto `Task` aggiornato completo |
| **Nuovo comportamento** | `"assignee": null` rimuove l'assignee; `"assignee": { ... }` lo imposta o lo sostituisce |
| **Nuovo caso di errore** | `400 Bad Request` — oggetto `assignee` fornito ma mancante di `userId` o `displayName` |
| **Compatibilità** | Le richieste senza campo `assignee` si comportano in modo identico a prima |

Tutti gli altri endpoint (`GET /tasks`, `GET /tasks/:id`, `DELETE /tasks/:id`) sono **di sola lettura rispetto a questo cambiamento** — restituiscono il campo `assignee` quando presente, e la forma della risposta è altrimenti invariata.

---

## Approccio Implementativo

### Fase 1: Estendere i tipi
Aggiungere l'interfaccia `TaskAssignee` ed estendere `Task`, `CreateTaskInput` e `UpdateTaskInput` in `src/types/task.ts`.

### Fase 2: Estendere i metodi del service
In `taskService.ts`, aggiungere un metodo privato `validateAssignee()` che verifica che sia `userId` che `displayName` siano stringhe non vuote (lancia `AppError(400)` se no). Aggiornare `create()` per accettare e memorizzare `assignee`. Aggiornare `update()` per gestire `assignee: undefined` (nessun cambiamento), `assignee: null` (rimuovi) e `assignee: TaskAssignee` (imposta/sostituisci).

### Fase 3: Verificare il passthrough delle route
Verificare che `routes/tasks.ts` già inoltri `req.body.assignee` ai tipi di input del service. Con i tipi estesi nella Fase 1, TypeScript rileverà qualsiasi lacuna al momento della compilazione. Cambiamenti minimi o assenti al codice previsti.

---

## Constitution Check

- ✅ TypeScript strict mode — `assignee?: TaskAssignee` è completamente tipizzato; il caso `null` è esplicito in `UpdateTaskInput`
- ✅ Nessun tipo `any` — `TaskAssignee` è un'interfaccia tipizzata; nessun casting
- ✅ Compatibilità con versioni precedenti — tutti i nuovi campi sono opzionali; i test esistenti sono preservati (RNF-01)
- ✅ Le route gestiscono HTTP, i service gestiscono la logica di business — validazione dell'assignee in `taskService.ts`, non nel route handler
- ✅ I tipi definiscono i contratti — `TaskAssignee` definita in `types/task.ts` prima di qualsiasi modifica al service o alle route
- ✅ Nessun nuovo file richiesto — il cambiamento è contenuto in tre file esistenti, esattamente come specificato nelle Considerazioni di Integrazione della spec
- ✅ I test esistenti devono passare — nessuna rimozione o rinominazione di campi, metodi o route esistenti
- ✅ Gli errori di validazione restituiscono 400 — `validateAssignee()` lancia `AppError(400)`
