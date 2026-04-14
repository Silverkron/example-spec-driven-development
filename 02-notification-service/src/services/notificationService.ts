/**
 * Notification service, delivery channels, and AppError.
 *
 * NotificationService owns the processing logic: validate, log, deliver.
 * DeliveryChannel implementations are injected — this decouples the service
 * from the specific delivery mechanism and makes unit testing straightforward.
 *
 * Constitution: "Routes handle HTTP, services handle delivery logic."
 * See plan: .specify/specs/001-notification-service/plan.md — Phases 2 and 3
 */

import nodemailer from 'nodemailer';
import type {
  NotificationPayload,
  NotificationEvent,
  DeliveryChannel,
} from '../types/notification.js';

/**
 * Typed application error — consistent with the task API server convention.
 * Constitution: "All errors are typed."
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * Development and test delivery channel.
 *
 * Logs a structured line to stdout. Used when NODE_ENV=development and
 * in unit/integration tests. Masks the recipient email address per NFR-03.
 *
 * Implements FR-03, FR-09
 */
export class LogDeliveryChannel implements DeliveryChannel {
  constructor(private readonly recipientEmail: string) {}

  async deliver(event: NotificationEvent): Promise<void> {
    const maskedEmail = this.maskEmail(this.recipientEmail);
    console.log(
      JSON.stringify({
        channel: 'log',
        eventType: event.eventType,
        taskId: event.taskId,
        taskTitle: event.taskTitle,
        newStatus: event.newStatus,
        receivedAt: event.receivedAt,
        recipient: maskedEmail, // NFR-03: mask full email address in logs
      }),
    );
  }

  // NFR-03: only the domain portion of the email address may appear in logs
  private maskEmail(email: string): string {
    const atIndex = email.indexOf('@');
    if (atIndex === -1) return '***';
    return `***${email.slice(atIndex)}`;
  }
}

/**
 * Production delivery channel — sends email via SMTP using Nodemailer.
 *
 * Requires: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS environment variables.
 * Implements FR-04, FR-05
 */
export class EmailDeliveryChannel implements DeliveryChannel {
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly recipientEmail: string) {
    // Environment variables read at construction time (not module load time)
    // so that tests can override them via environment variable injection.
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async deliver(event: NotificationEvent): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.SMTP_USER,
      to: this.recipientEmail,
      subject: `[Taskly] ${event.eventType}: ${event.taskTitle}`,
      text: [
        `Event: ${event.eventType}`,
        `Task: ${event.taskTitle} (${event.taskId})`,
        `New status: ${event.newStatus}`,
        `Received at: ${event.receivedAt}`,
      ].join('\n'),
    });
  }
}

/**
 * NotificationService — validates incoming payloads, logs events, and
 * delegates delivery to the injected channel.
 *
 * Implements FR-01 through FR-08 (see spec.md)
 */
export class NotificationService {
  constructor(private readonly channel: DeliveryChannel) {}

  async process(payload: NotificationPayload): Promise<void> {
    // FR-07: validate required fields before attempting delivery
    if (!payload.eventType) {
      throw new AppError('eventType is required', 400);
    }
    if (!payload.taskId) {
      throw new AppError('taskId is required', 400);
    }
    if (!payload.taskTitle) {
      throw new AppError('taskTitle is required', 400);
    }
    if (!payload.newStatus) {
      throw new AppError('newStatus is required', 400);
    }

    const event: NotificationEvent = {
      eventType: payload.eventType,
      taskId: payload.taskId,
      taskTitle: payload.taskTitle,
      newStatus: payload.newStatus,
      receivedAt: new Date().toISOString(), // FR-03: record receipt timestamp
    };

    // FR-03: log every received notification event
    console.log(
      `[notification] received ${event.eventType} for task ${event.taskId} at ${event.receivedAt}`,
    );

    // FR-08: delivery failures must be logged and result in HTTP 500 —
    // they must not be silently discarded
    try {
      await this.channel.deliver(event);
    } catch (err) {
      console.error('[notification] delivery failed:', err instanceof Error ? err.message : err);
      throw new AppError('Delivery failed', 500);
    }
  }
}
