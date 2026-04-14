# Scenario 3 — Funzionalità di Assegnazione

## La Storia

L'API di Taskly è in produzione da alcune settimane. Il notification service è attivo. Il product manager si avvicina al team di engineering con una richiesta semplice: "Possiamo aggiungere l'assegnazione delle attività? Solo un modo per dire 'questa attività appartiene ad Alice.'"

Il team di engineering è già passato di qui. Le richieste di feature "semplici" su un'API in produzione nascono spesso casi limite insidiosi: cosa succede alle attività esistenti? I client si rompono se la forma della risposta cambia? E se il campo assignee manca dalla richiesta?

Invece di tuffarsi direttamente nel codice, il team applica di nuovo l'SDD. Ma questa volta è diverso. Non stanno costruendo da zero. Stanno lavorando in un brownfield — una codebase che esiste, è in produzione e ha dei consumer. La spec deve riflettere questo.

---

## Guida agli Artefatti

### Passo 1: La Constitution

**File:** [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)

Apri questo file e nota quanto sia diverso dalle constitution degli Scenari 1 e 2. È breve. Dice: la constitution completa si trova nello Scenario 1. Leggila. Tutto ciò che c'è si applica anche qui.

Poi aggiunge tre mandati specifici per il brownfield:

1. Leggi la codebase esistente prima di apportare modifiche.
2. Preserva la compatibilità con le versioni precedenti.
3. Tratta l'interfaccia `Task` esistente come portante.

Questo è come appare l'SDD quando gestisce un progetto che ha già una constitution. Il team non riscrive i principi — li referenzia e aggiunge solo ciò che è nuovo. Il file della constitution diventa un briefing per il brownfield.

### Passo 2: La Spec

**File:** [`.specify/specs/002-task-assignment/spec.md`](./.specify/specs/002-task-assignment/spec.md)

La spec per questa feature è insolita in un modo importante: ha una sezione **Considerazioni di Integrazione**. Questa sezione non esiste nella spec dello Scenario 1, perché lo Scenario 1 era greenfield — non c'era nulla con cui integrarsi.

Leggi attentamente la sezione Considerazioni di Integrazione. Contiene tre cose distinte:

**Una tabella dei file che verranno modificati.** `src/types/task.ts`, `src/services/taskService.ts`, `src/routes/tasks.ts`. Non `src/server.ts` — quel file non ha bisogno di cambiare e la spec lo dice esplicitamente. Questo impedisce a un'AI di "utilmente" toccare il file server quando non ne ha bisogno.

**Una tabella dei file che NON devono essere modificati.** Questo è l'equivalente brownfield della sezione Fuori Scope. Nominare cosa non deve cambiare è importante quanto nominare cosa deve cambiare. Un'AI a cui viene data questa spec sa che `server.ts` è fuori limite.

**Vincoli di compatibilità con le versioni precedenti scritti esplicitamente.** L'interfaccia `Task` viene estesa, non sostituita. Il handler `PATCH /tasks/:id` non richiede modifiche alla logica. Nessuna firma di metodo esistente cambia. Questi vincoli sono indicati nella spec — non assunti, non sperati, ma esplicitamente documentati come requisiti che devono essere verificati prima che il lavoro sia considerato completo.

Nota che CA-06 nei criteri di accettazione recita: *"Tutti i criteri di accettazione di 001-task-api (CA-01 fino a CA-09 da quella spec) continuano a passare."* Una spec per una feature brownfield include esplicitamente i criteri di accettazione della spec esistente come criteri di accettazione. Così l'SDD previene le regressioni.

### Passo 3: Il Piano

**File:** [`.specify/specs/002-task-assignment/plan.md`](./.specify/specs/002-task-assignment/plan.md)

La sezione Panoramica Architetturale del piano è la più breve di tutti e tre gli scenari. Questo è corretto. Non sono necessari cambiamenti architetturali — la struttura a tre livelli dello Scenario 1 gestisce questa feature senza modifiche. Il piano lo riconosce esplicitamente: "il cambiamento è guidato dal modello dei dati."

La sezione del modello dei dati mostra qualcosa che vale studiare: l'interfaccia `UpdateTaskInput` ora ha `assignee?: TaskAssignee | null`. Il valore `null` non è un errore. È il meccanismo per *rimuovere* un'assegnazione. Questo design a tre stati (`undefined` = nessun cambiamento, `null` = rimuovi, `TaskAssignee` = imposta) è una decisione tecnica deliberata che vive nel piano — non nella spec (che ha solo detto "si può rimuovere un'assegnazione") e non nel file delle attività (che è troppo granulare per questo tipo di ragionamento progettuale).

Questo è a cosa serve la fase di piano: trasformare un requisito come "puoi rimuovere un'assegnazione" in una decisione tecnica precisa sulle forme dei tipi.

### Passo 4: Le Attività

**File:** [`.specify/specs/002-task-assignment/tasks.md`](./.specify/specs/002-task-assignment/tasks.md)

Otto attività per una feature che cambia tre file. Potrebbe sembrare una sovra-specificazione, ma guarda cosa cattura la granularità: T006 gestisce specificamente la logica a tre vie `undefined`/`null`/`TaskAssignee` nel metodo `update()`. La sezione Note segnala la distinzione `null` vs `undefined` in JavaScript e mette in guardia contro lo spostamento della logica nel route handler.

Senza questa granularità, un assistente AI potrebbe implementare il caso `null` in modo errato (trattando `null` come `undefined` e non rimuovendo l'assignee), o potrebbe spostare la logica nel route handler (violando il principio "le route gestiscono HTTP" della constitution). Il file delle attività è abbastanza specifico da prevenire entrambi gli errori.

Nota anche l'ultima nota: *"Se senti l'impulso di creare un nuovo file, rileggi la sezione Considerazioni di Integrazione della spec."* Questo è un guardrail. Quando si lavora con assistenti AI su feature brownfield, l'AI a volte genera nuovi file invece di modificare quelli esistenti, perché i nuovi file sono più facili che capire cosa esiste già. Il file delle attività nomina esplicitamente questo anti-pattern.

### Passo 5: Il Codice

**Directory:** [`src/`](./src/)

I file in questa directory sono le versioni *modificate* del codice dello Scenario 1. Contengono intestazioni `// MODIFICA RISPETTO ALLO SCENARIO 1` e commenti inline `// NUOVO` / `// MODIFICATO` in tutto il codice.

Leggi il codice in questo ordine:

1. [`src/types/assignment.ts`](./src/types/assignment.ts) — I tipi estesi. Nota come `TaskAssignee` sia una nuova interfaccia, ma `Task`, `CreateTaskInput` e `UpdateTaskInput` siano semplicemente estesi con campi opzionali. Il file mostra esplicitamente le sezioni "invariato" e "esteso".

2. [`src/services/taskService.ts`](./src/services/taskService.ts) — Il service esteso. Trova i tre blocchi `// NUOVO`: il metodo privato `validateAssignee()`, la gestione dell'assignee in `create()`, e la logica a tre vie dell'assignee in `update()`. Tutto il resto è uguale allo Scenario 1.

3. [`src/routes/tasks.ts`](./src/routes/tasks.ts) — Le route con modifiche minime. Due righe `// NUOVO` aggiunte: `assignee: req.body.assignee` negli handler `POST /` e `PATCH /:id`. Nient'altro è cambiato. Il file delle route è quasi identico allo Scenario 1 — esattamente come aveva previsto il piano.

---

## Punti Chiave dell'SDD

**La sezione Considerazioni di Integrazione è ciò che rende sicuro l'SDD brownfield.** Senza di essa, aggiungere una feature a un'API esistente è un gioco di supposizioni. Quali file devono cambiare? Quali campi è sicuro modificare? Quali test esistenti non devono rompersi? La sezione Considerazioni di Integrazione dell'SDD rende tutto ciò esplicito — prima che l'AI scriva una singola riga di codice. Il risultato è una spec che può essere data a un'AI con la certezza che non romperà accidentalmente l'API esistente.

**La deriva della spec è prevenuta dalla continuità della spec.** Nota che la spec di questo scenario fa riferimento direttamente alla spec precedente: *"Costruita su: 001-task-api."* I criteri di accettazione includono esplicitamente i criteri della spec precedente come requisiti. Così l'SDD previene uno dei problemi più comuni nello sviluppo brownfield: una nuova feature che funziona in isolamento ma rompe il comportamento esistente che avrebbe dovuto estendere. La spec rende esplicito quel requisito, il piano lo rispetta, e le attività lo verificano.

**Il piano è dove i requisiti "semplici" diventano decisioni tecniche precise.** La richiesta del product manager era "aggiungi l'assegnazione delle attività". La spec l'ha tradotta in user story e requisiti funzionali. Ma ci è voluta la fase di piano per portare in superficie la sottile domanda tecnica: come fa una richiesta `PATCH` a *rimuovere* un'assegnazione? La risposta (`null` nel corpo della richiesta) è una decisione progettuale deliberata. È nel piano perché è la fase giusta per essa — dopo che i requisiti sono chiari, prima che le attività siano scritte.
