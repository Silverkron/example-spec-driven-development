/**
 * Notification service, canali di delivery e AppError.
 *
 * NotificationService possiede la logica di elaborazione: valida, registra, consegna.
 * Le implementazioni di DeliveryChannel sono iniettate — questo disaccoppia il service
 * dal meccanismo di delivery specifico e rende semplice il testing con unit test.
 *
 * Constitution: "Le route gestiscono HTTP, i service gestiscono la logica di delivery."
 * Piano: .specify/specs/001-notification-service/plan.md — Fasi 2 e 3
 */

import nodemailer from 'nodemailer';
import type {
  NotificationPayload,
  NotificationEvent,
  DeliveryChannel,
} from '../types/notification.js';

/**
 * Errore applicativo tipizzato — coerente con la convenzione del server API delle attività.
 * Constitution: "Tutti gli errori sono tipizzati."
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
 * Canale di delivery per sviluppo e test.
 *
 * Registra una riga strutturata su stdout. Usato quando NODE_ENV=development e
 * nei unit/integration test. Maschera l'indirizzo email del destinatario per RNF-03.
 *
 * Implementa RF-03, RF-09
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
        recipient: maskedEmail, // RNF-03: maschera l'indirizzo email completo nei log
      }),
    );
  }

  // RNF-03: solo la porzione del dominio dell'indirizzo email può apparire nei log
  private maskEmail(email: string): string {
    const atIndex = email.indexOf('@');
    if (atIndex === -1) return '***';
    return `***${email.slice(atIndex)}`;
  }
}

/**
 * Canale di delivery per la produzione — invia email via SMTP usando Nodemailer.
 *
 * Richiede le variabili d'ambiente: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 * Implementa RF-04, RF-05
 */
export class EmailDeliveryChannel implements DeliveryChannel {
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly recipientEmail: string) {
    // Variabili d'ambiente lette al momento della costruzione (non al caricamento del modulo)
    // affinché i test possano sovrascriverle tramite iniezione di variabili d'ambiente.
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
        `Evento: ${event.eventType}`,
        `Attività: ${event.taskTitle} (${event.taskId})`,
        `Nuovo stato: ${event.newStatus}`,
        `Ricevuto alle: ${event.receivedAt}`,
      ].join('\n'),
    });
  }
}

/**
 * NotificationService — valida i payload in arrivo, registra gli eventi e
 * delega la delivery al canale iniettato.
 *
 * Implementa RF-01 fino a RF-08 (vedi spec.md)
 */
export class NotificationService {
  constructor(private readonly channel: DeliveryChannel) {}

  async process(payload: NotificationPayload): Promise<void> {
    // RF-07: valida i campi obbligatori prima di tentare la delivery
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
      receivedAt: new Date().toISOString(), // RF-03: registra il timestamp di ricezione
    };

    // RF-03: registra ogni evento di notifica ricevuto
    console.log(
      `[notifica] ricevuto ${event.eventType} per attività ${event.taskId} alle ${event.receivedAt}`,
    );

    // RF-08: i fallimenti di delivery devono essere registrati e risultare in HTTP 500
    // — non devono essere scartati silenziosamente
    try {
      await this.channel.deliver(event);
    } catch (err) {
      console.error('[notifica] delivery fallita:', err instanceof Error ? err.message : err);
      throw new AppError('Delivery failed', 500);
    }
  }
}
