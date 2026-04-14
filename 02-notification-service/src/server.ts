/**
 * Taskly Notification Service — punto di ingresso.
 *
 * NOTA: Questo repository è educativo. Non è presente package.json né tsconfig.json.
 * Il codice dimostra i pattern implementativi dell'SDD, non una configurazione di build
 * per la produzione. Per eseguire questo in un progetto reale, aggiungi Express e
 * Nodemailer come dipendenze e configura TypeScript con `"strict": true` e
 * `"module": "NodeNext"`.
 *
 * Le uniche responsabilità di questo file:
 *   1. Selezionare il canale di delivery in base a NODE_ENV
 *   2. Creare l'app Express e applicare il middleware
 *   3. Montare i moduli delle route
 *   4. Registrare la gestione globale degli errori
 *   5. Avviare il listener HTTP
 *
 * Constitution: "Nessuna logica in server.ts."
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  NotificationService,
  LogDeliveryChannel,
  EmailDeliveryChannel,
  AppError,
} from './services/notificationService.js';
import { createNotificationRouter } from './routes/notifications.js';

const app = express();

app.use(express.json());

// Seleziona il canale di delivery in base all'ambiente.
// In sviluppo: registra su stdout (RF-09 — nessuna email reale inviata).
// In produzione: invia email via SMTP (RF-04).
const recipientEmail = process.env.NOTIFICATION_RECIPIENT_EMAIL ?? '';
const channel =
  process.env.NODE_ENV === 'development'
    ? new LogDeliveryChannel(recipientEmail)
    : new EmailDeliveryChannel(recipientEmail);

// Istanzia il service con il canale selezionato e monta le route.
// Constitution: "Dependency injection invece di stato globale."
const notificationService = new NotificationService(channel);
app.use('/', createNotificationRouter(notificationService));

/**
 * Middleware globale di gestione degli errori.
 * Constitution: "I fallimenti di delivery non mandano in crash il service."
 * Constitution: "Nessuna esposizione dello stato interno."
 */
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error('Errore non gestito:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// CA-05: default alla porta 3001 per evitare conflitti con l'API delle attività sulla porta 3000
const PORT = process.env.PORT ?? '3001';

app.listen(Number(PORT), () => {
  console.log(`Taskly Notification Service in ascolto su http://localhost:${PORT}`);
});

export { app };
