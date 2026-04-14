# Attività: Taskly Notification Service

**Piano:** [001-notification-service/plan.md](./plan.md)
**Totale attività:** 12

---

## Fase 1: Tipi e Interfacce

- [x] T001 — `src/types/notification.ts` — Definire il tipo union `NotificationEventType` (`'TASK_CREATED' | 'TASK_UPDATED'`)
- [x] T002 — `src/types/notification.ts` — Definire l'interfaccia `NotificationPayload` (la forma del corpo HTTP in arrivo: `eventType`, `taskId`, `taskTitle`, `newStatus`)
- [x] T003 — `src/types/notification.ts` — Definire l'interfaccia `NotificationEvent` (uguale al payload più `receivedAt: string`) e l'interfaccia `DeliveryChannel` con un metodo `deliver(event: NotificationEvent): Promise<void>`

---

## Fase 2: Canali di Delivery

- [x] T004 — `src/services/notificationService.ts` — Implementare la classe `LogDeliveryChannel` che implementa `DeliveryChannel`; `deliver()` scrive una riga di log strutturata su stdout includendo tipo di evento, ID attività e timestamp (usato in sviluppo e test — RF-09, RF-03)
- [x] T005 — `src/services/notificationService.ts` — Implementare la classe `EmailDeliveryChannel` che implementa `DeliveryChannel`; `deliver()` invia un'email via Nodemailer usando le variabili d'ambiente `SMTP_*`; il costruttore accetta `recipientEmail: string` (RF-04, RF-05)

---

## Fase 3: Notification Service

- [x] T006 — `src/services/notificationService.ts` — Definire la classe `AppError` con i campi `message` e `statusCode` (coerente con la convenzione del server API)
- [x] T007 — `src/services/notificationService.ts` — Implementare la classe `NotificationService` con un `DeliveryChannel` iniettato; implementare `process(payload: NotificationPayload): Promise<void>` che valida i campi obbligatori (lancia `AppError(400)` per `eventType`, `taskId`, `taskTitle` o `newStatus` mancanti), costruisce un `NotificationEvent` con `receivedAt`, registra l'evento e chiama `this.channel.deliver(event)`
- [x] T008 — `src/services/notificationService.ts` — In `process()`, racchiudi la chiamata a `deliver()` in un try/catch; in caso di fallimento, registra l'errore (senza esporre lo stack trace esternamente) e lancia `AppError('Delivery failed', 500)` (RF-08)

---

## Fase 4: Route Handler

- [x] T009 — `src/routes/notifications.ts` — Implementare il route handler `POST /notify`: analizza il corpo come `NotificationPayload`, chiama `notificationService.process()`, restituisce `{ received: true }` in caso di successo; inoltra gli errori a next (CA-01, CA-02)
- [x] T010 — `src/routes/notifications.ts` — Implementare il route handler `GET /health` che restituisce `{ status: 'ok' }` con HTTP 200

---

## Fase 5: Collegamento del Server

- [x] T011 — `src/server.ts` — Creare l'app Express, applicare il middleware JSON, selezionare il canale di delivery in base a `NODE_ENV` (`LogDeliveryChannel` per `development`, `EmailDeliveryChannel` per la produzione), istanziare `NotificationService` con il canale selezionato, montare il router delle notifiche
- [x] T012 — `src/server.ts` — Registrare il middleware globale degli errori che serializza `AppError` come JSON (stesso pattern del server API delle attività); avviare il listener su `process.env.PORT` con default a `3001`; registrare l'indirizzo in ascolto su stdout (CA-05)

---

## Note

- T001–T003 devono essere completate prima di T004–T008 (i tipi sono importati dalle implementazioni del service).
- T004–T005 devono essere completate prima di T006–T008 (i canali di delivery sono dipendenze di `NotificationService`).
- T006–T008 devono essere completate prima di T009–T010 (le route importano `NotificationService` e `AppError`).
- T009–T010 devono essere completate prima di T011–T012 (il server importa il router).
- `EmailDeliveryChannel` (T005) dovrebbe essere revisionata attentamente durante l'implementazione: le variabili d'ambiente `SMTP_*` devono essere lette al momento della costruzione, non al caricamento del modulo, per supportare il testing con override delle variabili d'ambiente.
- Il mascheramento degli indirizzi email nei log (RNF-03) dovrebbe essere implementato in `LogDeliveryChannel.deliver()` — non nel route handler.
