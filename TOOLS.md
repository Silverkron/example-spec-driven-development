# Panoramica degli Strumenti SDD — Inizio 2026

Lo Spec-Driven Development ha prodotto un ecosistema di strumenti piccolo ma in maturazione. Questa pagina copre le tre opzioni più diffuse a inizio 2026, con una tabella comparativa per aiutarti a scegliere.

---

## GitHub Spec Kit

**Tipo:** CLI open source
**Flusso di lavoro:** Quattro fasi — specify → plan → tasks → implement

Spec Kit è la cosa più vicina a un'implementazione di riferimento della metodologia SDD. È stato sviluppato da GitHub e segue il flusso di lavoro a quattro fasi descritto in questo repository. La CLI crea la struttura della cartella `.specify/`, fornisce comandi per far avanzare una feature attraverso ogni fase, ed è progettata per essere indipendente dall'agente — gli stessi artefatti spec possono essere consumati da Claude Code, GitHub Copilot, Gemini CLI, Cursor, o qualsiasi altro assistente AI in grado di leggere file.

Il concetto centrale di Spec Kit è la **constitution**: un file dei principi a livello di progetto che viene incluso in ogni sessione AI per garantire coerenza tra le fasi e le feature. Quando esegui `spec-kit implement`, combina la constitution, la spec, il piano e le attività in un prompt strutturato che l'AI usa come contesto fondante.

**Differenziatore chiave:** Design indipendente dall'agente. Non sei vincolato a un provider AI o un editor specifico. Gli artefatti sono file Markdown semplici che vivono nel repository insieme al codice.

**Più adatto a:** Team che usano più strumenti AI, o che vogliono gli artefatti spec sotto version control e visibili nelle pull request. È anche una scelta solida per i team che vogliono imporre un processo spec coerente tra i contributori.

---

## AWS Kiro

**Tipo:** Estensione VS Code
**Flusso di lavoro:** Tre fasi — specify → plan → execute

Kiro è l'ingresso di Amazon nello spazio SDD, distribuito come estensione VS Code. Il suo flusso di lavoro semplifica il modello a quattro fasi in tre fasi, unendo la suddivisione delle attività nella fase execute — Kiro genera attività granulari internamente come parte dell'esecuzione, invece di produrre un artefatto `tasks.md` separato.

Kiro ha un'integrazione più profonda con l'ecosistema AWS rispetto agli altri strumenti: comprende le convenzioni di denominazione dei servizi AWS, può estrarre contesto dai tuoi stack CloudFormation o CDK, e produce piani che fanno riferimento a pattern specifici AWS (Lambda, DynamoDB, API Gateway, ecc.) quando questi servizi rientrano nello scope.

**Differenziatore chiave:** Integrazione VS Code più stretta e consapevolezza AWS nativa. Se il tuo progetto è AWS-native, Kiro riduce il sovraccarico di specificare vincoli infrastrutturali esplicitamente — li inferisce dalla configurazione dello stack esistente.

**Più adatto a:** Progetti AWS-native, team già impegnati con VS Code, e sviluppatori che preferiscono un'esperienza più guidata nell'editor rispetto a un flusso di lavoro CLI.

---

## Tessl Framework

**Tipo:** Framework di sviluppo spec-first
**Flusso di lavoro:** Approccio living-spec — la spec rimane sincronizzata con il codice durante e dopo l'implementazione

Tessl prende una posizione architetturale diversa da Spec Kit e Kiro. Invece di trattare la spec come un documento che informa l'implementazione e poi viene messo da parte, Tessl mantiene una **living spec**: una rappresentazione strutturata del comportamento previsto dell'applicazione che viene continuamente sincronizzata con il codice effettivo. Quando cambi un dettaglio implementativo, Tessl può rilevare **spec drift** — una divergenza tra ciò che dice la spec e ciò che fa il codice — e segnalarlo durante la revisione.

(*Spec drift* è l'erosione graduale dell'accuratezza della spec nel tempo, man mano che l'implementazione evolve senza aggiornamenti corrispondenti alla spec. È un punto di fallimento comune nei progetti longevi.)

Il formato spec di Tessl è più strutturato del semplice Markdown — usa un formato con schema che abilita la verifica automatica della coerenza. Questo lo rende più potente ma anche più opinionato: adotti il formato di Tessl, non il tuo.

**Differenziatore chiave:** Living spec e rilevamento del drift. Per i team che vogliono che la spec rimanga autorevole per tutto il ciclo di vita del prodotto — non solo al momento dell'implementazione iniziale — Tessl fornisce strumenti che altri approcci non hanno.

**Più adatto a:** Prodotti con lunghe finestre di manutenzione, team con alto turnover di sviluppatori (dove l'accuratezza della spec ha valore per l'onboarding), e organizzazioni che vogliono imporre la coerenza spec-codice come parte della pipeline CI.

---

## Confronto

| Strumento | Approccio | Formato spec | Agente / Editor | Più adatto a |
|---|---|---|---|---|
| GitHub Spec Kit | CLI a quattro fasi (specify → plan → tasks → implement) | Markdown semplice in `.specify/` | Indipendente dall'agente (Claude Code, Copilot, Gemini, Cursor, ecc.) | Team che usano più strumenti AI; spec-as-code nel version control |
| AWS Kiro | Estensione VS Code a tre fasi (specify → plan → execute) | Markdown strutturato nella sidebar VS Code | VS Code + AWS | Progetti AWS-native; esperienza guidata nell'editor |
| Tessl Framework | Living spec (continuamente sincronizzata) | Formato strutturato con schema | Specifico del framework | Prodotti longevi; rilevamento del drift; accuratezza della spec nel tempo |

---

Tutti e tre gli strumenti condividono la stessa intuizione di fondo: il prompting one-shot non strutturato non scala. Dove differiscono è nel quanto chiedono di impegnarsi nel loro specifico flusso di lavoro e formato. Spec Kit minimizza il lock-in mantenendo tutto in Markdown semplice. Kiro minimizza l'attrito per gli utenti VS Code + AWS. Tessl massimizza la fedeltà della spec a lungo termine al costo di adottare un formato più opinionato.

Gli scenari in questo repository seguono il modello Spec Kit — quattro fasi, Markdown semplice, nessun lock-in — perché è l'approccio più generale e il più facile da capire senza installare nulla.
