# Piano: Taskly REST API Server

**Spec:** [001-task-api/spec.md](./spec.md)
**Stato:** Approvato

---

## Contesto Tecnico

- **Runtime:** Node.js 20 LTS
- **Linguaggio:** TypeScript 5.x, strict mode abilitato
- **Framework HTTP:** Express 4.x
- **Storage:** In memoria (una semplice `Map` con chiave l'ID dell'attività) — nessun database per questa iterazione
- **Generazione ID:** `crypto.randomUUID()` dal modulo `crypto` integrato di Node — nessun pacchetto esterno necessario
- **Testing:** Vitest per unit test, Supertest + Vitest per integration test

---

## Panoramica Architetturale

Il server segue un'architettura a tre livelli:

```
Richiesta HTTP
    ↓
[ routes/tasks.ts ]          ← analizza la richiesta, chiama il service, restituisce la risposta HTTP
    ↓
[ services/taskService.ts ]  ← logica di business, validazione, storage in memoria
    ↓
[ types/task.ts ]            ← interfacce TypeScript condivise tra i due livelli
```

`server.ts` collega l'app Express, monta il router delle attività e registra il middleware di gestione degli errori. Non contiene logica di business.

---

## Modello dei Dati

```typescript
// types/task.ts

type TaskStatus = 'todo' | 'in-progress' | 'done';

interface Task {
  id: string;           // UUID, assegnato alla creazione
  title: string;        // stringa non vuota
  description?: string; // testo libero opzionale
  status: TaskStatus;   // default 'todo' alla creazione
  createdAt: string;    // timestamp ISO 8601
  updatedAt: string;    // timestamp ISO 8601, aggiornato ad ogni PATCH
}

interface CreateTaskInput {
  title: string;
  description?: string;
}

interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
}
```

---

## Contratti API

### Creare un'attività

| | |
|---|---|
| **Metodo** | `POST` |
| **Percorso** | `/tasks` |
| **Corpo richiesta** | `{ "title": "stringa (obbligatoria)", "description": "stringa (opzionale)" }` |
| **Risposta successo** | `201 Created` — oggetto `Task` completo |
| **Risposte errore** | `400 Bad Request` — `{ "error": "title is required" }` |

### Elencare tutte le attività

| | |
|---|---|
| **Metodo** | `GET` |
| **Percorso** | `/tasks` |
| **Corpo richiesta** | Nessuno |
| **Risposta successo** | `200 OK` — array di oggetti `Task` (array vuoto se non ne esistono) |

### Recuperare un'attività tramite ID

| | |
|---|---|
| **Metodo** | `GET` |
| **Percorso** | `/tasks/:id` |
| **Corpo richiesta** | Nessuno |
| **Risposta successo** | `200 OK` — singolo oggetto `Task` |
| **Risposte errore** | `404 Not Found` — `{ "error": "Task not found" }` |

### Aggiornare un'attività

| | |
|---|---|
| **Metodo** | `PATCH` |
| **Percorso** | `/tasks/:id` |
| **Corpo richiesta** | Qualsiasi sottoinsieme di `{ "title": string, "description": string, "status": TaskStatus }` |
| **Risposta successo** | `200 OK` — oggetto `Task` aggiornato completo |
| **Risposte errore** | `400 Bad Request` — valori di campo non validi; `404 Not Found` — l'attività non esiste |

### Eliminare un'attività

| | |
|---|---|
| **Metodo** | `DELETE` |
| **Percorso** | `/tasks/:id` |
| **Corpo richiesta** | Nessuno |
| **Risposta successo** | `204 No Content` — corpo vuoto |
| **Risposte errore** | `404 Not Found` — `{ "error": "Task not found" }` |

---

## Approccio Implementativo

### Fase 1: Tipi e interfacce
Definire le interfacce `Task`, `CreateTaskInput` e `UpdateTaskInput` in `types/task.ts`. Questa è la fondazione — tutti gli altri file dipendono da essa.

### Fase 2: Layer service
Implementare `TaskService` in `services/taskService.ts`. Il service possiede lo store in memoria (una `Map<string, Task>`) ed espone cinque metodi: `create`, `findAll`, `findById`, `update`, `delete`. Tutta la logica di validazione vive qui. Questa fase può essere completamente testata con unit test senza Express.

### Fase 3: Route handler
Implementare i cinque route handler in `routes/tasks.ts`. Ogni handler delega al service e mappa i risultati o gli errori del service alle risposte HTTP. Nessuna logica di business qui — solo parsing delle richieste e serializzazione delle risposte.

### Fase 4: Collegamento del server e gestione degli errori
Implementare `server.ts`: creare l'app Express, montare il router delle attività su `/tasks`, registrare un middleware globale di gestione degli errori che cattura le istanze di `AppError` e le serializza come JSON. Avviare il server.

---

## Constitution Check

- ✅ TypeScript strict mode — dichiarato nel contesto tecnico, imposto da `tsconfig.json`
- ✅ Nessun tipo `any` — tutte le interfacce sono esplicite; storage tipizzato come `Map<string, Task>`
- ✅ Le route gestiscono HTTP, i service gestiscono la logica di business — imposto dalla panoramica architetturale e dalla separazione delle fasi
- ✅ I tipi definiscono i contratti — tutte le entità definite in `types/task.ts` prima di qualsiasi implementazione
- ✅ Nessuna logica in `server.ts` — scope del file server limitato al collegamento del middleware e all'avvio del listener
- ✅ Unit test per i metodi dei service — specificati nella Fase 2 (Vitest)
- ✅ Integration test per le route — specificati nella Fase 3 (Supertest + Vitest)
- ✅ Tutti gli errori sono tipizzati — classe `AppError` porta il codice di stato HTTP
- ✅ Errori di validazione restituiscono 400, errori "non trovato" restituiscono 404 — definiti nei contratti API
- ✅ Nomenclatura file in `camelCase` — `taskService.ts`, `tasks.ts`
- ✅ Percorsi route in `kebab-case` con sostantivi plurali — `/tasks`, `/tasks/:id`
