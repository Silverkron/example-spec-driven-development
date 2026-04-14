# Spec: Taskly Notification Service

**ID Spec:** 001-notification-service
**Stato:** Approvata
**Autore:** Taskly Engineering

---

## Panoramica

Il team di Taskly ha ricevuto feedback dagli utenti che i membri del team perdono gli aggiornamenti alle attività — non si accorgono quando un'attività a cui tengono viene creata o il suo stato cambia. Il team ha deciso di aggiungere le notifiche.

Invece di incorporare la logica delle notifiche direttamente nel server API delle attività esistente, il team ha scelto di costruire un **notification microservice separato**. Questo mantiene il server API focalizzato sulla gestione delle attività, rende il sistema di notifiche distribuibile indipendentemente, e permette di cambiare o estendere il meccanismo di delivery delle notifiche senza toccare l'API principale.

Questa spec copre la prima versione del notification service: un service HTTP leggero che riceve eventi di notifica dall'API delle attività e li consegna. Per la versione iniziale, "consegna" significa registrare la notifica su stdout e inviare un'email di base tramite un provider di email transazionale.

---

## User Story

1. **Come membro del team,** voglio ricevere un'email quando viene creata una nuova attività, così posso essere consapevole dei nuovi elementi di lavoro senza controllare attivamente l'app.
2. **Come membro del team,** voglio ricevere un'email quando lo stato di un'attività cambia, così so quando il lavoro è progredito o completato.
3. **Come server API delle attività,** voglio inviare un evento di notifica a un service separato, così il mio tempo di risposta ai client non è bloccato dalla delivery delle notifiche.
4. **Come team di engineering di Taskly,** voglio che il notification service sia distribuibile e testabile indipendentemente dall'API delle attività, così possiamo aggiornare la logica delle notifiche senza ridistribuire l'intero backend.
5. **Come team di engineering di Taskly,** voglio che i fallimenti delle notifiche vengano registrati e segnalati senza mandare in crash l'API delle attività, così una pipeline di notifiche rotta non influisce sulla gestione principale delle attività.

---

## Requisiti Funzionali

- **RF-01:** Il notification service deve esporre un endpoint `POST /notify` che l'API delle attività può chiamare quando si verifica un evento su un'attività.
- **RF-02:** L'endpoint deve accettare un payload JSON che include: il tipo di evento (es. `TASK_CREATED`, `TASK_UPDATED`), l'ID dell'attività, il titolo dell'attività e il nuovo stato.
- **RF-03:** Il service deve registrare ogni evento di notifica ricevuto su stdout, inclusi il tipo di evento, l'ID dell'attività e il timestamp.
- **RF-04:** Il service deve tentare di inviare una notifica email per ogni evento ricevuto. L'email deve includere il tipo di evento, il titolo dell'attività e il nuovo stato.
- **RF-05:** L'indirizzo email del destinatario deve essere configurabile tramite una variabile d'ambiente (`NOTIFICATION_RECIPIENT_EMAIL`). Per la versione iniziale, tutte le notifiche vengono inviate a un singolo indirizzo configurato.
- **RF-06:** Il service deve restituire HTTP 200 e una conferma JSON quando una notifica è stata ricevuta con successo e messa in coda per la delivery.
- **RF-07:** Se il corpo della richiesta in arrivo è privo di campi obbligatori, il service deve restituire HTTP 400 con un errore descrittivo.
- **RF-08:** Se la delivery fallisce (es. il provider email non è raggiungibile), il service deve registrare il fallimento e restituire HTTP 500 — non deve scartare silenziosamente il fallimento.
- **RF-09:** Il service deve essere avviabile localmente senza dipendenze esterne, usando una modalità "dry run" che registra la notifica invece di inviare un'email reale quando `NODE_ENV=development`.

---

## Requisiti Non Funzionali

- **RNF-01:** Il service deve rispondere a `POST /notify` entro 100ms quando in esecuzione in modalità dry-run (cioè quando nessuna email reale viene inviata).
- **RNF-02:** Il service deve essere stateless. Non persiste la cronologia delle notifiche. Ogni richiesta in arrivo viene elaborata indipendentemente.
- **RNF-03:** Il service non deve memorizzare né registrare indirizzi email completi nei log delle richieste — solo la porzione del dominio (es. `user@example.com` registrato come `***@example.com`).
- **RNF-04:** L'endpoint `POST /notify` deve essere chiamabile dal server API in esecuzione su una porta diversa dello stesso host senza problemi CORS (non applicabile per chiamate server-to-server).

---

## Fuori Scope

- Preferenze di notifica specifiche per utente (chi riceve quali eventi) — tutti gli eventi vanno al singolo destinatario configurato.
- Cronologia delle notifiche o conferme di lettura — il service non memorizza record delle notifiche inviate.
- Notifiche push, SMS o integrazione Slack — solo email e logging su stdout.
- Logica di retry per le delivery fallite — i fallimenti vengono registrati e segnalati ma non ritentati automaticamente.
- Autenticazione del chiamante `POST /notify` — l'endpoint è trusted-network only in questa versione.
- Un'interfaccia web o dashboard per le notifiche.

---

## Criteri di Accettazione

- **CA-01:** `POST /notify` con un payload valido restituisce HTTP 200 e `{ "received": true }`.
- **CA-02:** `POST /notify` con un campo `eventType` mancante restituisce HTTP 400 e un corpo JSON di errore che identifica `eventType` come campo mancante.
- **CA-03:** Quando `NODE_ENV=development`, una notifica ricevuta viene registrata su stdout e nessuna email reale viene inviata.
- **CA-04:** L'output del log per una notifica ricevuta include il tipo di evento, l'ID dell'attività e un timestamp ISO 8601.
- **CA-05:** Il service si avvia sulla porta definita da `PORT` (con default a `3001` per evitare conflitti con l'API delle attività su `3000`).
- **CA-06:** Un fallimento di delivery produce HTTP 500 e un log che include il messaggio di errore — nessun stack trace nel corpo della risposta HTTP.
