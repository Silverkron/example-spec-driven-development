# Spec: Assegnazione delle Attività

**ID Spec:** 002-task-assignment
**Stato:** Approvata
**Autore:** Taskly Engineering
**Costruita su:** [001-task-api](../../../../01-task-api-server/.specify/specs/001-task-api/spec.md)

---

## Panoramica

Il team di Taskly ha osservato che le attività spesso vengono perse perché non c'è un proprietario chiaro. I membri del team creano attività ma nessuno le raccoglie perché tutti assumono che qualcun altro se ne stia occupando.

Il team di prodotto richiede una soluzione: le attività dovrebbero essere assegnabili a un specifico membro del team. L'assegnazione è opzionale — le attività non assegnate devono continuare a funzionare esattamente come oggi. Quando un'attività è assegnata, le informazioni sull'assegnatario vengono memorizzate sull'attività e visibili nella risposta dell'attività.

Questa spec è **additiva** — estende le API delle attività esistenti senza rimuovere o modificare alcun comportamento attuale. Tutti gli endpoint esistenti devono continuare a funzionare senza cambiamenti.

---

## User Story

1. **Come team lead,** voglio assegnare un'attività a un specifico membro del team durante la creazione, così la proprietà è chiara fin dall'inizio.
2. **Come team lead,** voglio assegnare o riassegnare un'attività a un diverso membro del team aggiornandola, così la proprietà può cambiare man mano che il progetto evolve.
3. **Come membro del team,** voglio vedere a chi è assegnata un'attività quando la visualizzo, così so chi contattare riguardo ai progressi.
4. **Come membro del team,** voglio poter creare e aggiornare attività senza fornire un assegnatario, così l'assegnazione rimane opzionale e non rompe il mio flusso di lavoro esistente.
5. **Come team di engineering di Taskly,** voglio aggiungere l'assegnazione al modello delle attività esistente senza rompere alcun consumer API attuale, così questo cambiamento può essere distribuito in modo sicuro.

---

## Requisiti Funzionali

- **RF-01:** Un'attività può avere un campo `assignee` opzionale. Se presente, deve includere il `userId` dell'assegnatario (stringa) e il `displayName` (stringa).
- **RF-02:** L'assegnazione può essere impostata al momento della creazione: `POST /tasks` può includere un oggetto `assignee` opzionale nel corpo della richiesta.
- **RF-03:** L'assegnazione può essere impostata o cambiata su un'attività esistente: `PATCH /tasks/:id` può includere un oggetto `assignee` opzionale.
- **RF-04:** Un'assegnazione esistente può essere rimossa includendo `"assignee": null` in una richiesta `PATCH /tasks/:id`.
- **RF-05:** Se non viene fornito alcun assegnatario alla creazione dell'attività, il campo `assignee` dell'attività deve essere `undefined` (non `null`, non un oggetto vuoto). Le attività esistenti senza assegnatario non devono essere influenzate da questo cambiamento.
- **RF-06:** Le risposte di `GET /tasks` e `GET /tasks/:id` devono includere il campo `assignee` quando uno è impostato, e ometterlo quando non è impostato. La forma della risposta non deve cambiare per le attività senza assegnatario.
- **RF-07:** Se viene fornito un oggetto `assignee` ma manca `userId` o `displayName`, la richiesta deve essere rifiutata con HTTP 400.
- **RF-08:** I cambiamenti di assegnazione devono riflettersi nel timestamp `updatedAt` dell'attività.

---

## Requisiti Non Funzionali

- **RNF-01:** Tutti i criteri di accettazione esistenti da `001-task-api` devono continuare a passare senza modifiche. Questa feature è puramente additiva.
- **RNF-02:** Il campo `assignee` non deve essere obbligatorio in nessun endpoint esistente o nuovo. L'assegnazione rimane opzionale in tutto.
- **RNF-03:** L'aggiunta di `assignee` non deve aumentare il tempo di risposta oltre la soglia esistente di 200ms.

---

## Fuori Scope

- Validare che lo `userId` nell'assegnatario corrisponda a un utente reale — le API non hanno un user service con cui verificare in questa iterazione.
- Filtrare o interrogare le attività per assegnatario — `GET /tasks` continua a restituire tutte le attività.
- Notifica quando un'attività viene assegnata — il notification service esiste, ma attivarlo per gli eventi di assegnazione è una spec separata.
- Assegnatari multipli per attività — un'attività ha al massimo un assegnatario.
- Una cronologia degli `assignee` o un audit trail delle assegnazioni passate.

---

## Considerazioni di Integrazione

Questa sezione documenta i vincoli di integrazione che si applicano perché questa spec estende una codebase esistente. Questi vincoli devono essere verificati prima che l'implementazione sia considerata completa.

### File che verranno modificati

| File | Cosa cambia |
|---|---|
| `src/types/task.ts` | Aggiungere il campo opzionale `assignee?: TaskAssignee` all'interfaccia `Task`; aggiungere l'interfaccia `TaskAssignee`; aggiungere `assignee` a `CreateTaskInput` e `UpdateTaskInput` |
| `src/services/taskService.ts` | Gestire `assignee` nei metodi `create()` e `update()`; validare la struttura dell'assignee quando fornita |
| `src/routes/tasks.ts` | Passare `assignee` dal corpo della richiesta ai tipi di input del service — nessun cambiamento di logica richiesto |

### File che NON devono essere modificati

| File | Motivo |
|---|---|
| `src/server.ts` | Nessun cambiamento richiesto; il collegamento del server non è influenzato |

### Vincoli di compatibilità con le versioni precedenti

- **L'interfaccia `Task` viene estesa, non sostituita.** Il nuovo campo `assignee` è opzionale (`assignee?: TaskAssignee`). Tutto il codice esistente che costruisce o legge un `Task` senza `assignee` rimane TypeScript valido.
- **I route handler esistenti non richiedono modifiche alla logica.** Il handler `PATCH /tasks/:id` già passa i campi `req.body` ai tipi di input del service. Aggiungere `assignee` a `UpdateTaskInput` significa che il handler esistente lo inoltrerà automaticamente.
- **Nessuna firma di metodo del service esistente cambia.** `create(input: CreateTaskInput)` e `update(id, input: UpdateTaskInput)` vengono estesi attraverso i loro tipi di input, non sostituiti.

### Test esistenti che devono continuare a passare

Tutti i criteri di accettazione da `001-task-api` (CA-01 fino a CA-09) devono passare senza modifiche dopo che questo cambiamento viene distribuito. In particolare:
- Le attività create senza un `assignee` non devono includere un campo `assignee` nella risposta (RF-06, RF-05).
- `PATCH /tasks/:id` con solo `{ "status": "in-progress" }` deve aggiornare solo lo status (CA-06) — il comportamento PATCH esistente è invariato.

---

## Criteri di Accettazione

- **CA-01:** `POST /tasks` con `{ "title": "...", "assignee": { "userId": "u1", "displayName": "Alice" } }` restituisce HTTP 201 con l'attività incluso l'oggetto `assignee`.
- **CA-02:** `POST /tasks` senza un campo `assignee` restituisce HTTP 201 con un'attività che NON include un campo `assignee` (compatibile con versioni precedenti).
- **CA-03:** `PATCH /tasks/:id` con `{ "assignee": { "userId": "u2", "displayName": "Bob" } }` aggiorna l'assegnatario e restituisce l'attività completa aggiornata.
- **CA-04:** `PATCH /tasks/:id` con `{ "assignee": null }` rimuove l'assegnatario; l'attività restituita non include un campo `assignee`.
- **CA-05:** `PATCH /tasks/:id` con `{ "assignee": { "userId": "u1" } }` (manca `displayName`) restituisce HTTP 400.
- **CA-06:** Tutti i criteri di accettazione di `001-task-api` esistenti (CA-01 fino a CA-09 da quella spec) continuano a passare.
