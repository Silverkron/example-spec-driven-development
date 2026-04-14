/**
 * Taskly Notification Service — entry point.
 *
 * NOTE: This repository is educational. There is no package.json or tsconfig.json.
 * The code demonstrates SDD implementation patterns, not a production build setup.
 * To run this in a real project, you would add Express and Nodemailer as dependencies
 * and configure TypeScript with `"strict": true` and `"module": "NodeNext"`.
 *
 * This file's only responsibilities:
 *   1. Select the delivery channel based on NODE_ENV
 *   2. Create the Express app and apply middleware
 *   3. Mount route modules
 *   4. Register global error handling
 *   5. Start the HTTP listener
 *
 * Constitution: "No logic in server.ts."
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

// Select delivery channel based on environment.
// In development: log to stdout (FR-09 — no real email sent).
// In production: send email via SMTP (FR-04).
const recipientEmail = process.env.NOTIFICATION_RECIPIENT_EMAIL ?? '';
const channel =
  process.env.NODE_ENV === 'development'
    ? new LogDeliveryChannel(recipientEmail)
    : new EmailDeliveryChannel(recipientEmail);

// Instantiate service with the selected channel and mount routes.
// Constitution: "Dependency injection over global state."
const notificationService = new NotificationService(channel);
app.use('/', createNotificationRouter(notificationService));

/**
 * Global error-handling middleware.
 * Constitution: "Delivery failures do not crash the service."
 * Constitution: "No leaking of internal state."
 */
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// AC-05: default to port 3001 to avoid conflict with the task API on port 3000
const PORT = process.env.PORT ?? '3001';

app.listen(Number(PORT), () => {
  console.log(`Taskly Notification Service listening on http://localhost:${PORT}`);
});

export { app };
