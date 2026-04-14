/**
 * Notification route handlers.
 *
 * Responsibility: parse HTTP requests, call NotificationService, return responses.
 * No validation logic here — that belongs in NotificationService.
 *
 * Constitution: "Routes handle HTTP, services handle delivery logic."
 * See plan: .specify/specs/001-notification-service/plan.md — API Contracts section
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notificationService.js';
import type { NotificationPayload } from '../types/notification.js';

export function createNotificationRouter(service: NotificationService): Router {
  const router = Router();

  /**
   * POST /notify
   * Receive a notification event from the task API.
   * See spec AC-01, AC-02, AC-06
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

      // AC-01: 200 with { received: true } on success
      res.status(200).json({ received: true });
    } catch (err) {
      next(err); // AC-02: AppError(400) / AC-06: AppError(500) handled by error middleware
    }
  });

  /**
   * GET /health
   * Lightweight health check for deployment infrastructure.
   * See plan: API Contracts section
   */
  router.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  return router;
}
