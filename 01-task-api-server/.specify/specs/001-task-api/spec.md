# Spec: Taskly REST API Server

**ID Spec:** 001-task-api
**Stato:** Approvata
**Autore:** Taskly Engineering

---

## Panoramica

Taskly ha bisogno di una REST API backend che permetta ai membri del team di creare, visualizzare, aggiornare ed eliminare attività. Le API sono il punto di accesso unico per tutti i dati delle attività — saranno consumate dal frontend web di Taskly e, in futuro, da altri servizi interni.

Questa spec copre la versione iniziale delle API: solo la gestione delle attività. L'autenticazione degli utenti, la gestione dei team e le notifiche sono esplicitamente fuori scope per questa iterazione.

---

## User Story

1. **Come membro del team,** voglio creare una nuova attività con un titolo e una descrizione opzionale, così posso tenere traccia del lavoro da svolgere.
2. **Come membro del team,** voglio elencare tutte le attività, così posso vedere lo stato corrente del lavoro nel team.
3. **Come membro del team,** voglio visualizzare i dettagli di una singola attività, così posso leggerne la descrizione completa e lo stato corrente.
4. **Come membro del team,** voglio aggiornare il titolo, la descrizione o lo stato di un'attività, così posso mantenere lo stato dell'attività accurato man mano che il lavoro avanza.
5. **Come membro del team,** voglio eliminare un'attività, così posso rimuovere elementi di lavoro non più rilevanti.

---

## Requisiti Funzionali

- **RF-01:** Le API devono supportare la creazione di un'attività. Un'attività richiede un titolo (stringa, non vuota). La descrizione è opzionale.
- **RF-02:** Le API devono supportare l'elenco di tutte le attività. La risposta deve includere ogni attività nel sistema.
- **RF-03:** Ogni attività deve avere un campo `status`. Gli stati validi sono: `todo`, `in-progress`, `done`. Le nuove attività hanno come default `todo`.
- **RF-04:** Le API devono supportare il recupero di una singola attività tramite il suo identificatore univoco.
- **RF-05:** Le API devono supportare l'aggiornamento di un'attività. Qualsiasi combinazione di `title`, `description` e `status` può essere aggiornata in una singola richiesta. I campi non inclusi nella richiesta non devono essere modificati.
- **RF-06:** Le API devono supportare l'eliminazione di un'attività tramite il suo identificatore univoco.
- **RF-07:** Ogni attività deve registrare il timestamp di quando è stata creata e di quando è stata aggiornata l'ultima volta.
- **RF-08:** Gli identificatori delle attività devono essere univoci e persistenti. Una volta assegnato, l'identificatore di un'attività non deve cambiare.
- **RF-09:** Le richieste con dati non validi (campi obbligatori mancanti, valori di stato non validi) devono essere rifiutate con una risposta di errore descrittiva.
- **RF-10:** Le richieste per attività che non esistono devono restituire una risposta chiara di "non trovato".

---

## Requisiti Non Funzionali

- **RNF-01:** Le API devono restituire risposte entro 200ms per tutte le operazioni in condizioni normali di carico (nodo singolo, senza database esterno).
- **RNF-02:** Le API devono restituire tutte le risposte in formato JSON con un header `Content-Type: application/json`.
- **RNF-03:** Le API devono essere stateless: ogni richiesta deve portare tutte le informazioni necessarie per elaborarla. Nessun cookie di sessione.
- **RNF-04:** Le API devono essere eseguibili localmente da qualsiasi sviluppatore del team senza dipendenze esterne. Per la versione iniziale, lo storage in memoria è accettabile.

---

## Fuori Scope

- Autenticazione e autorizzazione degli utenti — tutti gli endpoint sono non autenticati in questa versione.
- Storage persistente — uno store in memoria è sufficiente per la versione iniziale. L'integrazione con il database è una spec separata.
- Assegnazione delle attività agli utenti — questo sarà affrontato in una spec futura (vedi `002-task-assignment`).
- Paginazione per l'elenco delle attività — tutte le attività vengono restituite in una singola risposta per la versione iniziale.
- Prioritizzazione delle attività, etichette o scadenze.
- Notifiche di alcun tipo quando le attività vengono create o aggiornate.

---

## Criteri di Accettazione

- **CA-01:** `POST /tasks` con un corpo valido restituisce HTTP 201 e l'attività creata inclusi il suo `id` assegnato, `status` (`todo`), `createdAt` e `updatedAt`.
- **CA-02:** `POST /tasks` con un campo `title` mancante restituisce HTTP 400 e un corpo JSON di errore che identifica `title` come campo non valido.
- **CA-03:** `GET /tasks` restituisce HTTP 200 e un array JSON di tutte le attività. Restituisce un array vuoto quando non esistono attività.
- **CA-04:** `GET /tasks/:id` restituisce HTTP 200 e l'attività quando esiste.
- **CA-05:** `GET /tasks/:id` per un ID inesistente restituisce HTTP 404.
- **CA-06:** `PATCH /tasks/:id` con `{ "status": "in-progress" }` aggiorna solo lo status e restituisce l'attività completa aggiornata.
- **CA-07:** `PATCH /tasks/:id` con `{ "status": "archived" }` restituisce HTTP 400 — `"archived"` non è uno stato valido.
- **CA-08:** `DELETE /tasks/:id` restituisce HTTP 204 e rimuove l'attività dalle successive risposte `GET /tasks`.
- **CA-09:** `DELETE /tasks/:id` per un ID inesistente restituisce HTTP 404.
