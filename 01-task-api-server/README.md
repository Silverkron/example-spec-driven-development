# Scenario 1 — Task API Server

## La Storia

Il progetto Taskly è appena partito. Il product manager ha condiviso i requisiti: il team ha bisogno di una REST API che permetta ai membri del team di creare, visualizzare, aggiornare ed eliminare attività. Non esiste ancora una codebase — questo è sviluppo greenfield.

Uno sviluppatore del team ha deciso di applicare lo Spec-Driven Development prima di scrivere qualsiasi codice. La sua prima mossa non è aprire un terminale. È aprire un editor di testo e scrivere una spec.

---

## Guida agli Artefatti

### Passo 1: La Constitution

**File:** [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)

Prima che inizi qualsiasi lavoro specifico per una feature, lo sviluppatore scrive la **constitution** — un documento che definisce i principi non negoziabili per l'intero progetto Taskly. Questo non è una spec per una feature specifica. Sono le regole permanenti del progetto: TypeScript strict mode, come devono essere gestiti gli errori, come deve essere strutturata la codebase, quali test sono richiesti.

La constitution viene scritta una volta per progetto (non una volta per feature) e viene inclusa come contesto in ogni sessione AI successiva. Pensala come un prompt di sistema persistente circoscritto a questa codebase: mantiene l'AI all'interno delle norme stabilite dal team, anche settimane o mesi dopo l'inizio del progetto.

Nota che la constitution non dice nulla su cosa fa Taskly — dice solo come deve essere costruito.

### Passo 2: La Spec

**File:** [`.specify/specs/001-task-api/spec.md`](./.specify/specs/001-task-api/spec.md)

Con la constitution in vigore, lo sviluppatore scrive la spec per la prima feature: le API dei task. La spec descrive **cosa** si sta costruendo e **perché** — in termini non tecnici.

Alcune cose da notare:

- **La spec non menziona Express.** Né Node.js. Né TypeScript. Lo stack tecnologico è irrilevante in questa fase — la spec cattura requisiti, non decisioni implementative. Questo è intenzionale e importante. Se il team decidesse in seguito di passare da Express a Fastify, la spec non cambia. Cambia solo il piano.

- **La sezione "Fuori Scope" è importante quanto i requisiti.** Nominare esplicitamente cosa *non* è incluso previene lo scope creep durante l'implementazione. Quando l'AI implementa questa spec, non aggiungerà autenticazione o paginazione solo perché sembrano aggiunte "ovvie" — sono esplicitamente escluse.

- **I criteri di accettazione sono verificabili.** Ogni criterio è abbastanza specifico da poter essere verificato da uno sviluppatore (o da un test automatizzato). "Le API funzionano correttamente" non è un criterio di accettazione. "POST /tasks con un campo `title` mancante restituisce HTTP 400 e un corpo JSON che identifica `title` come campo non valido" lo è.

### Passo 3: Il Piano

**File:** [`.specify/specs/001-task-api/plan.md`](./.specify/specs/001-task-api/plan.md)

Il piano è dove le decisioni tecniche appaiono per la prima volta. La spec diceva "le API devono supportare la creazione di un'attività". Il piano dice "useremo Express 4.x, l'entità task avrà queste interfacce TypeScript, e l'endpoint POST /tasks accetterà questo corpo di richiesta e restituirà questa forma di risposta".

Alcune cose da notare:

- **Il piano fa riferimento alla spec per tutto.** La sezione del modello dei dati non inventa requisiti — traduce i requisiti della spec in tipi TypeScript. Ogni campo di interfaccia risale a un requisito funzionale.

- **Il constitution check è obbligatorio.** Alla fine del piano, lo sviluppatore verifica esplicitamente che ogni principio nella constitution sia soddisfatto. Questo è il momento in cui vengono catturate le scorciatoie architetturali — prima che venga scritto qualsiasi codice. Se il piano violasse la constitution (ad esempio, mettendo la logica di validazione nel route handler invece che nel service), verrebbe corretto qui, non in una code review dopo ore di lavoro di implementazione.

- **L'approccio implementativo è a fasi.** Invece di descrivere il codice tutto in una volta, il piano suddivide l'implementazione in quattro fasi. Questo ritmo è importante: significa che la Fase 1 (tipi) può essere completamente revisionata prima che inizi la Fase 2 (service). Rende anche più naturale la suddivisione in attività nel passo successivo.

### Passo 4: Le Attività

**File:** [`.specify/specs/001-task-api/tasks.md`](./.specify/specs/001-task-api/tasks.md)

Il file delle attività traduce le quattro fasi del piano in 12 elementi granulari e pronti per l'implementazione. Ogni attività identifica un percorso file e una descrizione in una frase di cosa implementare. Le attività sono progettate in modo che uno sviluppatore (o un'AI) possa completarne ognuna senza dover fare domande di chiarimento.

Nota che le attività sono già spuntate in questo repository — rappresentano lo stato completato dopo l'implementazione. In un progetto reale, inizieresti con tutte le caselle non spuntate e le spunteresti man mano che l'AI completa ognuna.

La sezione Note in fondo definisce l'ordine delle dipendenze. Questo è importante quando si lavora con un'AI: se chiedi all'AI di implementare T010 (routes) prima di T004 (AppError), o fallirà perché l'import non esiste, o inventerà la propria gestione degli errori — che entrerà in conflitto con ciò che richiede la constitution.

### Passo 5: Il Codice

**Directory:** [`src/`](./src/)

I file TypeScript sono l'output dell'implementazione. Leggili in questo ordine:

1. [`src/types/task.ts`](./src/types/task.ts) — Le interfacce `Task`, `CreateTaskInput` e `UpdateTaskInput`. Sono esattamente quelle definite dal modello dei dati del piano.
2. [`src/services/taskService.ts`](./src/services/taskService.ts) — La classe `TaskService` con tutta la logica di business. Nota come ogni metodo pubblico abbia un commento che fa riferimento al requisito funzionale che implementa (es. `// FR-03`, `// FR-09`).
3. [`src/routes/tasks.ts`](./src/routes/tasks.ts) — I cinque route handler. Ogni handler è snello: analizza la richiesta, chiama il service, restituisce la risposta. I route handler non contengono alcuna validazione o logica di business.
4. [`src/server.ts`](./src/server.ts) — Il punto di ingresso del server. Collega l'app Express, monta il router e registra la gestione degli errori. Nessuna logica di business.

---

## Punti Chiave dell'SDD

**La spec non menziona lo stack tecnologico.** La spec per questo scenario descrive una REST API per la gestione delle attività — ma non menziona mai Express, Node.js o TypeScript. Questo è corretto. Una spec descrive cosa deve fare il sistema, non con cosa è costruito. Lo stack tecnologico è una decisione della fase di piano. Questa separazione è importante perché i requisiti sono più stabili delle scelte tecnologiche. Se li mescoli, finisci per riscrivere le spec ogni volta che aggiorni una dipendenza.

**La constitution è il primo artefatto, non l'ultimo.** Molti team scrivono documenti sugli standard di codice dopo aver già scritto molto codice — come esercizio di pulizia. L'SDD inverte questo. La constitution viene scritta prima che inizi qualsiasi lavoro su una feature, e viene consultata alla fine di ogni piano (il constitution check). Questo rende gli standard portanti sin dal primo giorno, non aspirazionali a posteriori.

---

## Cosa c'è Dopo

Nello Scenario 2, il team di Taskly decide di estrarre le notifiche in un microservizio separato. Vedrai come l'SDD si applica a un nuovo servizio che non esisteva nello Scenario 1 — incluso come un servizio separato ottiene la propria constitution.

**Continua con [Scenario 2 — Notification Service](../02-notification-service/README.md).**
