# Taskly API — Constitution del Progetto

Questa constitution definisce i principi non negoziabili per il server API di Taskly. Ogni spec, piano e decisione implementativa deve conformarsi a questi standard. Quando ti viene fornito questo file come contesto, trattalo come un vincolo vincolante — non un suggerimento.

---

## Qualità del Codice

- **TypeScript strict mode è obbligatorio.** Nessun tipo `any`. Nessuna type assertion (`as SomeType`) a meno che il valore non sia già stato validato. Tutte le firme di funzione devono avere tipi di ritorno espliciti.
- **ESLint è imposto.** Tutto il nuovo codice deve passare il ruleset ESLint configurato senza avvisi. Non disabilitare le regole lint con commenti inline senza una ragione documentata.
- **Nessun codice morto.** Non lasciare codice commentato, import inutilizzati o funzioni stub nella codebase. Se qualcosa non è ancora necessario, non aggiungerlo ancora.

---

## Architettura

- **Le route gestiscono HTTP, i service gestiscono la logica di business.** Un route handler è responsabile del parsing della richiesta, della chiamata al metodo di service appropriato, e della restituzione della risposta HTTP. La logica di business — regole di validazione, manipolazione dei dati, condizioni di errore — vive nel layer service, non nel route handler.
- **I tipi definiscono i contratti.** Tutte le entità (Task, User, ecc.) sono definite come interfacce TypeScript nella directory `types/`. I route handler e i metodi dei service devono usare questi tipi — nessuna forma di oggetto inline.
- **Nessuna logica in `server.ts`.** Il file server è responsabile solo del collegamento di middleware e moduli di route, e dell'avvio del listener HTTP. Non contiene logica di business e nessuna definizione di route.
- **Dependency injection invece di stato globale.** Le istanze dei service dovrebbero essere passate come dipendenze dove possibile. Evita singleton a livello di modulo che rendono difficile il testing.

---

## Testing

- **Unit test per tutti i metodi dei service.** Ogni metodo pubblico di una classe service deve avere un unit test corrispondente che copra sia il percorso felice che almeno un percorso di fallimento.
- **Integration test per tutte le route.** Ogni route deve avere almeno un integration test che eserciti l'intero stack HTTP (non solo il service in isolamento).
- **I test non devono dipendere da servizi esterni.** I unit test per i service usano dati in memoria. Gli integration test possono usare un database di test ma non devono chiamare API di terze parti.
- **Posizione dei file di test:** co-locati con il modulo sotto test, usando il suffisso `.test.ts` (es. `taskService.test.ts` si trova accanto a `taskService.ts`).

---

## Gestione degli Errori

- **Tutti gli errori sono tipizzati.** Non lanciare oggetti `Error` semplici con un messaggio stringa. Definisci una classe `AppError` (o equivalente) che porta un codice di stato HTTP insieme al messaggio.
- **Le route non devono esporre errori interni ai client.** Cattura tutti gli errori non gestiti in un middleware di gestione degli errori di primo livello e restituisci una risposta JSON sanificata. I stack trace non devono mai apparire nelle risposte API.
- **Gli errori di validazione restituiscono 400.** Campi obbligatori mancanti, tipi non validi e violazioni di vincoli restituiscono HTTP 400 con un corpo JSON che descrive quale campo ha fallito e perché.
- **Gli errori "non trovato" restituiscono 404.** Quando una risorsa non esiste, restituisci HTTP 404 — non restituire un 200 vuoto.

---

## Convenzioni di Nomenclatura

- **File:** `camelCase` per i file sorgente TypeScript (es. `taskService.ts`, `notificationRoutes.ts`).
- **Interfacce:** `PascalCase`, senza prefisso `I` (es. `Task`, non `ITask`).
- **Funzioni e metodi:** `camelCase` (es. `createTask`, `findTaskById`).
- **Costanti:** `SCREAMING_SNAKE_CASE` per le vere costanti (es. `MAX_TITLE_LENGTH`).
- **Percorsi delle route HTTP:** `kebab-case`, sostantivi plurali per le collezioni (es. `/tasks`, `/task-assignments`).
- **Variabili d'ambiente:** `SCREAMING_SNAKE_CASE` (es. `PORT`, `DATABASE_URL`).
