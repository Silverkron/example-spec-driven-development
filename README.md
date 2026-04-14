# Spec-Driven Development — Guida Pratica

Questo repository insegna lo **Spec-Driven Development (SDD)** attraverso tre esempi collegati, tutti costruiti attorno a una piattaforma fittizia di gestione delle attività chiamata **Taskly**. Ogni esempio è uno scenario autonomo che mostra come funziona l'SDD in una fase diversa della vita di un prodotto.

---

## Cos'è lo Spec-Driven Development?

L'SDD è un approccio strutturato alla costruzione di software con assistenti AI. Invece di dare all'AI un prompt di una riga e sperare per il meglio, si investe un po' di tempo in anticipo per produrre un insieme di artefatti di specifica — e poi si usano questi artefatti per guidare l'AI durante l'implementazione.

L'idea centrale è semplice: **la spec è la fonte di verità**. Prima che venga scritto il codice, esiste un documento scritto, chiaro, di cosa si sta costruendo, perché, e come. L'AI implementa seguendo quel documento — non un ricordo vago di cosa è stato detto nella finestra di chat.

Questo è importante perché gli assistenti AI per il codice sono potenti ma privi di direzione senza struttura. Una spec ben scritta trasforma un'AI da autocomplete del codice a un partner di implementazione affidabile.

---

## SDD vs. Vibe Coding

Potresti aver sentito il termine **vibe coding** — la pratica di descrivere quello che vuoi in una finestra di chat, accettare qualsiasi cosa l'AI generi, e iterare in modo ad hoc da lì. Il vibe coding funziona per script usa e getta ed esperimenti rapidi. Si rompe rapidamente per qualsiasi cosa tu intenda mantenere, estendere, o consegnare a un altro sviluppatore.

| | Vibe Coding | Spec-Driven Development |
|---|---|---|
| Punto di partenza | Un'idea approssimativa in una finestra di chat | Un artefatto spec scritto |
| Decisioni tecniche | Prese implicitamente dall'AI | Prese esplicitamente nella fase di piano |
| Controllo dello scope | Il drift è comune | Lo scope è delimitato dalla spec |
| Onboarding di un nuovo dev | "Chiedi all'AI cosa ha fatto" | Leggi la cartella `.specify/` |
| Gestione del brownfield | Fragile — l'AI indovina il contesto | Sezione integrazioni esplicita nella spec |

L'SDD non elimina l'AI dal quadro — struttura come la si usa.

---

## Le Quattro Fasi dell'SDD

Ogni scenario in questo repository segue le stesse quattro fasi:

### 1. Specify (Specifica)
Scrivi una `spec.md` che cattura **cosa** si sta costruendo e **perché** — in termini non tecnici. Questo è un documento di requisiti, non un progetto tecnico. Descrive user story, requisiti funzionali e criteri di accettazione. Notevolmente assente: quale framework usare, come strutturare il codice, com'è il modello dei dati. Queste decisioni appartengono alla fase successiva.

### 2. Plan (Piano)
Scrivi una `plan.md` che traduce la spec in **decisioni tecniche**. È qui che vengono definiti lo stack, l'architettura, il modello dei dati e i contratti API. Il piano risponde alla domanda: *dati questi requisiti, come costruiremo esattamente questo?*

### 3. Tasks (Attività)
Scrivi una `tasks.md` che suddivide il piano in **attività granulari e pronte per l'implementazione**. Ogni attività corrisponde approssimativamente a un file o una funzione. Le attività sono caselle di controllo — danno all'AI (e a te) un quadro chiaro di cosa è stato fatto e cosa resta.

### 4. Implement (Implementazione)
Usa la spec, il piano e le attività insieme come contesto del prompt per un assistente AI. L'AI implementa ogni attività seguendo i contratti definiti nel piano e i requisiti definiti nella spec. Tu revisioni e spunti le attività man mano che vengono completate.

---

## La Struttura della Cartella `.specify/`

Ogni scenario ha una cartella `.specify/` che contiene tutti gli artefatti SDD:

```
.specify/
├── memory/
│   └── constitution.md     ← principi e convenzioni a livello di progetto
└── specs/
    └── NNN-nome-feature/
        ├── spec.md         ← cosa si sta costruendo e perché
        ├── plan.md         ← come verrà costruito
        └── tasks.md        ← checklist di implementazione granulare
```

### `constitution.md`
La **constitution** (un termine usato nei tool SDD) definisce i principi non negoziabili per il progetto: standard di codice, approccio ai test, vincoli architetturali, convenzioni di nomenclatura. Viene scritta una volta per progetto ed è inclusa in ogni sessione AI successiva, affinché l'AI operi sempre all'interno delle norme stabilite dal team. Pensala come un prompt di sistema persistente, circoscritto a questa codebase.

### `spec.md`
La spec cattura i requisiti in termini umani. È intenzionalmente indipendente dalla tecnologia. Una buona spec può essere passata a qualsiasi sviluppatore — o a qualsiasi AI — e capirà cosa deve essere costruito senza dover fare domande di chiarimento.

### `plan.md`
Il piano è la traduzione tecnica della spec. Nomina il framework, definisce il modello dei dati con interfacce TypeScript, elenca gli endpoint API e descrive l'approccio di implementazione per fasi. Il piano include anche un **constitution check** — una conferma esplicita che il piano sia conforme a ogni principio definito nella constitution.

### `tasks.md`
Le attività sono il passo finale prima dell'implementazione. Ogni attività è abbastanza specifica da poter essere completata da uno sviluppatore (o da un'AI) senza ambiguità. Le attività fanno riferimento ai percorsi dei file, quindi l'AI sa esattamente dove scrivere il codice.

---

## L'Universo di Taskly

Tutti e tre gli scenari si svolgono nello stesso prodotto fittizio: **Taskly**, una piattaforma di gestione delle attività per piccoli team. Il dominio condiviso crea continuità tra gli esempi e permette di vedere come l'SDD evolve con una codebase nel tempo.

- **[Scenario 1 — Task API Server](./01-task-api-server/README.md):** Il backend di Taskly non esiste ancora. Uno sviluppatore riceve il requisito di costruire la REST API da zero. Questo scenario mostra l'SDD applicato allo sviluppo greenfield.

- **[Scenario 2 — Notification Service](./02-notification-service/README.md):** Il team decide di estrarre le notifiche in un microservizio separato. Questo scenario mostra come l'SDD si applica ai sistemi distribuiti — un nuovo servizio ottiene la propria constitution, spec e piano.

- **[Scenario 3 — Funzionalità di Assegnazione](./03-add-assignment-feature/README.md):** Viene richiesta una nuova funzionalità: le attività devono essere assegnabili a un membro del team. Questo scenario mostra come l'SDD gestisce lo sviluppo **brownfield** — aggiungere una nuova funzionalità a una codebase esistente senza rompere il comportamento attuale. (*Brownfield* indica qualsiasi sviluppo che avviene su una codebase che esiste già ed è in produzione.)

---

## Come Leggere Questo Repository

Per ogni scenario, segui questo ordine:

1. **Leggi il `README.md` dello scenario** — fornisce il contesto narrativo e ti guida attraverso ogni artefatto.
2. **Leggi `constitution.md`** — comprendi i principi che governano il progetto.
3. **Leggi `spec.md`** — capisci cosa si sta costruendo e perché, in termini non tecnici.
4. **Leggi `plan.md`** — vedi come quei requisiti si traducono in decisioni tecniche.
5. **Leggi `tasks.md`** — vedi come il piano viene suddiviso in passi di implementazione.
6. **Leggi il codice in `src/`** — i file TypeScript sono l'output dell'implementazione. Nota come il codice riflette direttamente i contratti definiti nel piano, e come i commenti fanno riferimento a requisiti specifici della spec.

Gli artefatti in `.specify/` sono il materiale didattico principale. Il codice in `src/` è illustrativo — mostra come appare l'output di un'implementazione guidata dall'SDD, ma il codice in sé non è la lezione.

---

## Una Nota sugli Strumenti

Esiste uno strumento CLI chiamato **spec-kit** (di GitHub) per creare automaticamente la struttura `.specify/`. Supporta il flusso di lavoro a quattro fasi ed è progettato per essere indipendente dall'agente — funziona con Claude Code, GitHub Copilot, Gemini CLI, Cursor e altri. Esiste anche un porting Node.js chiamato **spec-kit-nodejs**.

Questo repository è stato costruito **a mano**, senza la CLI, per chiarezza didattica. Quando capisci cosa contiene ogni artefatto e perché, usare uno strumento per crearli automaticamente diventa semplice. L'obiettivo qui è mostrare il ragionamento dietro la struttura, non solo la struttura stessa.

Per una panoramica più ampia degli strumenti SDD disponibili nel 2026, vedi [TOOLS.md](./TOOLS.md).
