# Taskly Notification Service — Constitution del Progetto

Questa constitution governa il Taskly Notification Service: un microservizio autonomo responsabile della consegna di notifiche in-app e via email quando si verificano eventi sulle attività. Viene eseguito come processo separato dal server API di Taskly e comunica tramite HTTP.

Questa constitution è specifica del notification service. Per il server API di Taskly, vedi `../../../01-task-api-server/.specify/memory/constitution.md`. Alcuni principi sono condivisi; altri sono specifici al contesto di questo service.

---

## Qualità del Codice

- **TypeScript strict mode è obbligatorio.** Nessun tipo `any`. Nessun parametro di funzione non tipizzato. Tutti i metodi di funzione e classe esportati devono avere tipi di ritorno espliciti.
- **ESLint è imposto.** Il notification service condivide la configurazione ESLint del team. Nessuna disabilitazione inline delle regole senza una ragione documentata.
- **Nessun codice morto.** Non aggiungere handler placeholder, canali di notifica stub o logica di delivery commentata. Se un canale (es. SMS) non è in scope, non crearne lo scaffold.

---

## Architettura

- **Singola responsabilità per modulo.** Il notification service ha un solo compito: ricevere un evento di notifica via HTTP e consegnarlo. Non possiede i dati delle attività. Non persiste la cronologia delle notifiche in questa iterazione. Non orchestra logica di business per conto del server API.
- **Le route gestiscono HTTP, i service gestiscono la logica di delivery.** La stessa separazione si applica qui come nel server API. Un route handler analizza la richiesta in arrivo e chiama il notification service. Il notification service decide come consegnare la notifica (email, log, ecc.).
- **I tipi definiscono i contratti — specialmente i contratti inter-servizio.** La forma del corpo della richiesta HTTP che il server API invia a questo service è definita come interfaccia TypeScript (`NotificationPayload`). Questo contratto non deve essere cambiato senza un cambiamento corrispondente sul lato del server API.
- **Nessuna logica in `server.ts`.** Il file server collega solo middleware, monta le route e avvia il listener.

---

## Testing

- **Unit test per il layer del notification service.** La classe `NotificationService` deve essere testabile con unit test senza avviare un server HTTP o effettuare tentativi di delivery reali. Usa la dependency injection per il canale di delivery affinché possa essere sostituito con un test double.
- **Integration test per la route `POST /notify`.** La route deve essere testata con una richiesta HTTP reale (usando Supertest o equivalente) per verificare l'intero ciclo richiesta-risposta.
- **I test non devono inviare email reali né effettuare chiamate HTTP esterne.** Qualsiasi tentativo di delivery esterno deve essere racchiuso in un'interfaccia iniettabile affinché i test possano sostituirla con un'implementazione no-op.

---

## Gestione degli Errori

- **I payload non validi restituiscono 400.** Se il corpo della richiesta in arrivo è privo di campi obbligatori o contiene tipi inaspettati, il service restituisce HTTP 400 con un corpo JSON di errore.
- **I fallimenti di delivery non mandano in crash il service.** Se il tentativo di delivery fallisce (es. il gateway email non è raggiungibile), il service registra l'errore e restituisce una risposta HTTP appropriata (500) — non lascia propagare l'eccezione non gestita.
- **Nessuna esposizione dello stato interno.** Stack trace e messaggi di errore interni non devono apparire nelle risposte HTTP.

---

## Comunicazione Inter-Servizio

- **HTTP fetch semplice — nessun message broker.** La comunicazione tra il server API e il notification service avviene tramite HTTP POST sincrono. Code di messaggi, event bus e pattern pub/sub sono fuori scope per questa iterazione.
- **Il server API è il chiamante, questo service è il ricevente.** Questo service non avvia mai chiamate in uscita verso il server API. La direzione della dipendenza è unidirezionale.
- **L'endpoint di notifica è fire-and-forget dal punto di vista del server API.** Il server API chiama `POST /notify` e non attende la risposta quando restituisce una risposta sull'attività al client. La delivery delle notifiche è un effetto collaterale, non un prerequisito.

---

## Convenzioni di Nomenclatura

- Coerenti con la constitution del server API di Taskly: `camelCase` per i file, `PascalCase` per le interfacce, `camelCase` per le funzioni, `SCREAMING_SNAKE_CASE` per costanti e variabili d'ambiente.
- Specifiche delle notifiche: i nomi dei tipi di evento usano `SCREAMING_SNAKE_CASE` (es. `TASK_CREATED`, `TASK_UPDATED`) per distinguerli a colpo d'occhio dai nomi delle entità.
