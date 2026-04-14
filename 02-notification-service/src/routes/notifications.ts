/**
 * Route handler delle notifiche.
 *
 * Responsabilità: analizzare le richieste HTTP, chiamare NotificationService, restituire le risposte.
 * Nessuna logica di validazione qui — appartiene a NotificationService.
 *
 * Constitution: "Le route gestiscono HTTP, i service gestiscono la logica di delivery."
 * Piano: .specify/specs/001-notification-service/plan.md — sezione Contratti API
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notificationService.js';
import type { NotificationPayload } from '../types/notification.js';

export function createNotificationRouter(service: NotificationService): Router {
  const router = Router();

  /**
   * POST /notify
   * Riceve un evento di notifica dall'API delle attività.
   * Vedi spec CA-01, CA-02, CA-06
   */
  router.post('/notify', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload: NotificationPayload = {
        eventType: req.body.eventType,
        taskId: req.body.taskId,
        taskTitle: req.body.taskTitle,
        newStatus: req.body.newStatus,
      };

      await service.process(payload);

      // CA-01: 200 con { received: true } in caso di successo
      res.status(200).json({ received: true });
    } catch (err) {
      next(err); // CA-02: AppError(400) / CA-06: AppError(500) gestite dal middleware degli errori
    }
  });

  /**
   * GET /health
   * Health check leggero per l'infrastruttura di deployment.
   * Piano: sezione Contratti API
   */
  router.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  return router;
}
