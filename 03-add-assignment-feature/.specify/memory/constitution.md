# Taskly API — Constitution del Progetto (Riferimento Brownfield)

Questo file è intenzionalmente breve. Il server API di Taskly ha già una constitution che governa tutto lo sviluppo su questa codebase:

**Vedi:** [`../../../01-task-api-server/.specify/memory/constitution.md`](../../../01-task-api-server/.specify/memory/constitution.md)

Tutti i principi lì definiti si applicano a questo lavoro di feature senza modifiche. TypeScript strict mode, ESLint, l'architettura route/service/types, le convenzioni di gestione degli errori, le convenzioni di nomenclatura e i requisiti di testing sono tutti invariati.

---

## Contesto Brownfield

Questa è la seconda spec per il server API di Taskly (`ID spec 002`). La prima spec (`001-task-api`) ha stabilito le API CRUD principali delle attività. Questa spec aggiunge l'assegnazione delle attività su quella fondazione.

Quando un assistente AI lavora con questa constitution, deve:

1. **Leggere la codebase esistente prima di apportare modifiche.** I file in `01-task-api-server/src/` sono la baseline. Qualsiasi modifica deve essere compresa in termini di ciò che esiste attualmente, non da zero.
2. **Preservare la compatibilità con le versioni precedenti.** L'interfaccia `Task` esistente, le route esistenti e i criteri di accettazione esistenti da `001-task-api` devono continuare a funzionare dopo l'aggiunta di questa feature. Nessun test esistente deve rompersi.
3. **Trattare l'interfaccia `Task` esistente come portante.** Il tipo `Task` ha dei consumer (route, metodi del service, test e potenzialmente client esterni). Aggiungere campi è accettabile. Rimuovere o rinominare campi è un cambiamento che rompe la compatibilità e non è in scope per questa spec.

---

## Cosa È Cambiato

L'unica differenza tra `001-task-api` e questo lavoro `002-task-assignment` è l'aggiunta dell'assegnazione delle attività: un'attività ora può essere opzionalmente assegnata a un membro del team. Tutto il resto è invariato.

In caso di dubbio, fa' riferimento alla constitution in `01-task-api-server/.specify/memory/constitution.md`.
