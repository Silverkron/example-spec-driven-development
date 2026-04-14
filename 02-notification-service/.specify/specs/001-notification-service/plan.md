# Piano: Taskly Notification Service

**Spec:** [001-notification-service/spec.md](./spec.md)
**Stato:** Approvato

---

## Contesto Tecnico

- **Runtime:** Node.js 20 LTS (uguale al server API delle attività — toolchain coerente del team)
- **Linguaggio:** TypeScript 5.x, strict mode abilitato
- **Framework HTTP:** Express 4.x
- **Delivery email:** Nodemailer con un provider SMTP transazionale in produzione; logger su stdout in sviluppo
- **Ambiente:** `NODE_ENV`, `PORT` (default `3001`), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFICATION_RECIPIENT_EMAIL`
- **Testing:** Vitest per unit test, Supertest + Vitest per integration test

---

## Panoramica Architetturale

```
Server API Taskly (porta 3000)
    |
    | POST /notify  (HTTP fetch, fire-and-forget)
    ↓
Notification Service (porta 3001)
    |
    ↓
[ routes/notifications.ts ]          ← analizza la richiesta, valida il payload, chiama il service
    |
    ↓
[ services/notificationService.ts ]  ← registra l'evento, seleziona il canale di delivery, tenta la consegna
    |
    ↓
[ interfaccia DeliveryChannel ]    ← EmailDeliveryChannel (produzione) | LogDeliveryChannel (sviluppo)
```

`server.ts` collega l'app Express e monta il router delle notifiche. Crea il canale di delivery in base a `NODE_ENV` e lo inietta in `NotificationService`.

L'interfaccia `DeliveryChannel` è la decisione architetturale chiave: disaccoppia il layer service dal meccanismo di delivery specifico. Questo significa che il service può essere testato con unit test iniettando un `DeliveryChannel` no-op, e futuri canali (Slack, SMS) possono essere aggiunti senza modificare il service.

---

## Modello dei Dati

```typescript
// types/notification.ts

// RF-02: tipi di evento validi
type NotificationEventType = 'TASK_CREATED' | 'TASK_UPDATED';

// La forma del payload che l'API delle attività invia a POST /notify (RF-02)
interface NotificationPayload {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
}

// Oggetto evento interno, esteso con un timestamp per il logging (RF-03, RF-04)
interface NotificationEvent {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
  receivedAt: string; // ISO 8601
}

// Astrazione del canale di delivery — implementata da EmailDeliveryChannel e LogDeliveryChannel
interface DeliveryChannel {
  deliver(event: NotificationEvent): Promise<void>;
}
```

---

## Contratti API

### Ricevere un evento di notifica

| | |
|---|---|
| **Metodo** | `POST` |
| **Percorso** | `/notify` |
| **Chiamante** | Server API delle attività (interno, server-to-server) |
| **Corpo richiesta** | `{ "eventType": "TASK_CREATED" \| "TASK_UPDATED", "taskId": "string", "taskTitle": "string", "newStatus": "string" }` |
| **Risposta successo** | `200 OK` — `{ "received": true }` |
| **Risposte errore** | `400 Bad Request` — `{ "error": "eventType is required" }` (o qualsiasi campo mancante); `500 Internal Server Error` — `{ "error": "Delivery failed" }` |

### Health check

| | |
|---|---|
| **Metodo** | `GET` |
| **Percorso** | `/health` |
| **Corpo richiesta** | Nessuno |
| **Risposta successo** | `200 OK` — `{ "status": "ok" }` |

L'health check è un endpoint leggero per l'infrastruttura di deployment. Il server API può fare polling su di esso per verificare che il notification service sia raggiungibile prima di inviare eventi.

---

## Approccio Implementativo

### Fase 1: Tipi e interfacce
Definire `NotificationEventType`, `NotificationPayload`, `NotificationEvent` e l'interfaccia `DeliveryChannel` in `types/notification.ts`.

### Fase 2: Canali di delivery
Implementare `LogDeliveryChannel` (registra su stdout, usato in sviluppo — RF-09) e `EmailDeliveryChannel` (invia via Nodemailer, usato in produzione — RF-04). Entrambi implementano `DeliveryChannel`.

### Fase 3: Notification service
Implementare `NotificationService` con un metodo `process(payload: NotificationPayload): Promise<void>`. Il service valida il payload (RF-07), costruisce un `NotificationEvent` con un timestamp `receivedAt` (RF-03), registra l'evento e delega la delivery al `DeliveryChannel` iniettato.

### Fase 4: Route handler
Implementare `POST /notify` e `GET /health` in `routes/notifications.ts`. Il handler notify delega a `NotificationService.process`. Gli errori del service vengono catturati e inoltrati al middleware degli errori.

### Fase 5: Collegamento del server
Implementare `server.ts`: creare l'app Express, selezionare il canale di delivery in base a `NODE_ENV`, istanziare `NotificationService`, montare le route, registrare il middleware degli errori, avviare il listener su `PORT` (default `3001`).

---

## Constitution Check

- ✅ TypeScript strict mode — coerente con le convenzioni di Taskly
- ✅ Nessun tipo `any` — tutte le forme payload e i contratti service sono interfacce tipizzate
- ✅ Le route gestiscono HTTP, i service gestiscono la logica di delivery — imposto dalla panoramica architetturale; il route handler solo analizza e delega
- ✅ I tipi definiscono i contratti — `NotificationPayload` è il contratto inter-servizio tipizzato; cambiarlo richiede un aggiornamento coordinato sul lato del server API
- ✅ Nessuna logica in `server.ts` — il server collega solo le dipendenze e avvia il listener
- ✅ Unit test per il notification service — `DeliveryChannel` è iniettabile, abilitando i test double
- ✅ Integration test per `POST /notify` — Supertest esercita l'intero ciclo della richiesta
- ✅ I test non devono inviare email reali — `LogDeliveryChannel` o un test double no-op personalizzato viene iniettato
- ✅ I payload non validi restituiscono 400 — validato in `NotificationService.process` prima della delivery
- ✅ Fallimenti di delivery registrati e restituzione di 500 — RF-08 gestito nel service e segnalato dal middleware degli errori
- ✅ Nessun stack trace nelle risposte HTTP — il middleware globale degli errori sanifica l'output degli errori
- ✅ Nomenclatura: file `camelCase`, interfacce `PascalCase`, tipi di evento `SCREAMING_SNAKE_CASE`
