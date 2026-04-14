# Scenario 2 — Notification Service

## La Storia

Il server API di Taskly è in produzione. Gli utenti sono soddisfatti della gestione delle attività, ma il team di prodotto ha ricevuto un feedback ricorrente: i membri del team non si accorgono degli aggiornamenti alle attività. Si autenticano e scoprono che attività a cui tenevano hanno cambiato stato senza che nessuno li avvisasse.

Il team di engineering decide di aggiungere le notifiche. Dopo una breve discussione, decide di non incorporare la logica delle notifiche nel server API esistente. La ragione: le notifiche sono una responsabilità distinta. Il server API deve rimanere focalizzato sulla gestione delle attività. Se il sistema di notifiche deve cambiare — o smette di funzionare — deve essere isolato dall'API principale.

La decisione è presa: costruire un microservizio di notifiche separato. Prima di scrivere qualsiasi codice, il team applica l'SDD.

---

## Guida agli Artefatti

### Passo 1: La Constitution

**File:** [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)

Nota che questo è un **nuovo file constitution**, separato da quello dello Scenario 1. Questa è una delle dimostrazioni chiave dello Scenario 2: nell'SDD, un microservizio separato ottiene la propria constitution.

La constitution del notification service condivide alcuni principi con la constitution del server API (TypeScript strict mode, ESLint, nessun `any`, separazione route/service). Ma aggiunge anche principi specifici al contesto di questo service:

- **Regole di comunicazione inter-servizio** — questo service è sempre il ricevente, mai il chiamante; il server API effettua chiamate fire-and-forget.
- **Gestione dei fallimenti di delivery** — i fallimenti devono essere registrati e segnalati, ma non devono mandare in crash il service.
- **Nessuna esposizione degli indirizzi email nei log** — un vincolo di privacy che non esiste nel server API.

Il fatto che ogni service abbia la propria constitution non è duplicazione — è incapsulamento. La constitution del notification service può evolversi indipendentemente. Se il team aggiunge la delivery via SMS e nuove convenzioni di nomenclatura per il codice specifico SMS, aggiornano la constitution del notification service senza toccare quella del server API.

### Passo 2: La Spec

**File:** [`.specify/specs/001-notification-service/spec.md`](./.specify/specs/001-notification-service/spec.md)

La spec rende concreta la decisione architetturale in linguaggio semplice. Leggi la User Story 3: *"Come server API delle attività, voglio inviare un evento di notifica a un service separato affinché il mio tempo di risposta ai client non sia bloccato dalla delivery delle notifiche."* Il server API è un utilizzatore di questo service — non solo un membro del team.

Nota che la sezione Fuori Scope è decisa: nessuna logica di retry, nessuno storico delle notifiche, nessuna autenticazione sull'endpoint. Questa è una restrizione intenzionale. La sezione Fuori Scope esplicita dell'SDD obbliga il team ad avere la conversazione "cosa NON stiamo costruendo" prima che inizi l'implementazione — invece di scoprire uno scope ambiguo a metà sprint.

### Passo 3: Il Piano

**File:** [`.specify/specs/001-notification-service/plan.md`](./.specify/specs/001-notification-service/plan.md)

La decisione architetturale più importante in questo piano è l'interfaccia `DeliveryChannel`. Leggi la sezione Panoramica Architetturale: il piano introduce un livello di astrazione tra il `NotificationService` e il meccanismo di delivery effettivo. Questa decisione non è arbitraria — è guidata da due requisiti nella spec:

1. RF-09: il service deve funzionare localmente senza inviare email reali.
2. Il requisito di testing della constitution: i test non devono inviare email reali.

L'interfaccia `DeliveryChannel` soddisfa entrambi. In sviluppo (e nei test), si inietta `LogDeliveryChannel`. In produzione, si inietta `EmailDeliveryChannel`. Il codice di `NotificationService` non cambia tra gli ambienti.

Nota anche l'interfaccia `NotificationPayload` nel modello dei dati. Questa interfaccia definisce il **contratto inter-servizio** — la forma JSON esatta che il server API deve inviare quando chiama `POST /notify`. È definita qui (nel piano del notification service) e il server API dovrà conformarsi ad essa. Senza SDD, questo contratto emerge spesso in modo ad hoc e causa bug di integrazione.

### Passo 4: Le Attività

**File:** [`.specify/specs/001-notification-service/tasks.md`](./.specify/specs/001-notification-service/tasks.md)

Confronta la suddivisione delle attività qui con quella dello Scenario 1. Le fasi corrispondono esattamente alle fasi del piano — ma nota che la Fase 2 è suddivisa in due attività per due implementazioni della stessa interfaccia (T004 per `LogDeliveryChannel`, T005 per `EmailDeliveryChannel`). La sezione Note segnala che `EmailDeliveryChannel` dovrebbe leggere le variabili d'ambiente al momento della costruzione, non al caricamento del modulo — un dettaglio implementativo sottile ma importante che la suddivisione delle attività porta in superficie esplicitamente.

### Passo 5: Il Codice

**Directory:** [`src/`](./src/)

Leggi il codice in questo ordine:

1. [`src/types/notification.ts`](./src/types/notification.ts) — Il `NotificationPayload` e l'interfaccia `DeliveryChannel`. Nota come l'interfaccia sia al centro del design.
2. [`src/services/notificationService.ts`](./src/services/notificationService.ts) — `LogDeliveryChannel`, `EmailDeliveryChannel` e `NotificationService`. Il metodo `process()` del service chiama `this.channel.deliver()` — non chiama mai Nodemailer direttamente.
3. [`src/routes/notifications.ts`](./src/routes/notifications.ts) — Due route handler: `POST /notify` e `GET /health`. Il route handler per `POST /notify` è otto righe di codice significativo.
4. [`src/server.ts`](./src/server.ts) — Il controllo di `NODE_ENV` che seleziona il canale di delivery vive qui, nella composition root. Il layer service non controlla mai `NODE_ENV`.

---

## Punti Chiave dell'SDD

**Un microservizio separato ottiene la propria constitution.** L'SDD scala ai sistemi distribuiti dando a ogni service il proprio documento di governance. La constitution del notification service eredita i principi generali di codice del team ma aggiunge vincoli specifici al service: regole di comunicazione inter-servizio, requisiti di privacy per l'output dei log, e vincoli di testing sulla delivery di email reali. Avere una constitution separata non è un overhead — è il meccanismo che mantiene il service coerente mentre evolve indipendentemente.

**La spec definisce il contratto inter-servizio prima che venga scritto qualsiasi codice.** L'interfaccia `NotificationPayload` è stata definita nella fase di piano, non durante l'implementazione. Questo significa che il team del server API e il team del notification service possono lavorare in parallelo: il team dell'API sa quale payload inviare, e il team del notification service sa quale payload aspettarsi. Senza SDD, questo contratto emerge spesso in modo ad hoc e causa bug di integrazione.

---

## Cosa c'è Dopo

Nello Scenario 3, il product manager di Taskly richiede una nuova funzionalità: le attività dovrebbero essere assegnabili a un specifico membro del team. Questa è la prima volta che il team aggiunge una feature a una codebase *esistente*. Vedrai come l'SDD gestisce lo sviluppo brownfield — in particolare, come la sezione Considerazioni di Integrazione nella spec previene la rottura del comportamento esistente.

**Continua con [Scenario 3 — Funzionalità di Assegnazione](../03-add-assignment-feature/README.md).**
