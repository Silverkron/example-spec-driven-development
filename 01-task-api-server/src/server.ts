/**
 * Taskly API Server — punto di ingresso.
 *
 * NOTA: Questo repository è educativo. Non è presente package.json né tsconfig.json.
 * Il codice dimostra i pattern implementativi dell'SDD, non una configurazione di build
 * per la produzione. Per eseguire questo in un progetto reale, aggiungi Express come
 * dipendenza e configura la compilazione TypeScript con `"strict": true` e
 * `"module": "NodeNext"`.
 *
 * Le uniche responsabilità di questo file:
 *   1. Creare l'app Express e applicare il middleware
 *   2. Montare i moduli delle route
 *   3. Registrare la gestione globale degli errori
 *   4. Avviare il listener HTTP
 *
 * Constitution: "Nessuna logica in server.ts"
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { TaskService, AppError } from './services/taskService.js';
import { createTaskRouter } from './routes/tasks.js';

const app = express();

// Analizza i corpi delle richieste JSON — necessario per i handler POST e PATCH
app.use(express.json());

// Istanzia il service e monta il router delle attività.
// Il service viene creato qui e iniettato nella factory del router.
// Constitution: "Dependency injection invece di stato globale."
const taskService = new TaskService();
app.use('/tasks', createTaskRouter(taskService));

/**
 * Middleware globale di gestione degli errori.
 *
 * Constitution: "Le route non devono esporre errori interni ai client."
 * Le istanze di AppError vengono serializzate come risposte JSON strutturate.
 * Qualsiasi non-AppError (eccezioni inaspettate) diventa un generico 500.
 */
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // Errore inaspettato — non esporre dettagli interni al client
  console.error('Errore non gestito:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT ?? '3000';

app.listen(Number(PORT), () => {
  console.log(`Taskly API in ascolto su http://localhost:${PORT}`);
});

export { app };
