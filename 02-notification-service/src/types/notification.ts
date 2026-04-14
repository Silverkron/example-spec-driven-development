/**
 * Tipi di dominio notifica per il Taskly Notification Service.
 *
 * Il tipo più importante qui è NotificationPayload — definisce il contratto
 * inter-servizio tra l'API delle attività e questo service. Cambiarlo
 * richiede un aggiornamento coordinato su entrambi i lati.
 *
 * Spec: .specify/specs/001-notification-service/spec.md
 * Piano: .specify/specs/001-notification-service/plan.md — sezione Modello dei Dati
 */

// RF-02: tipi di evento validi inviati dall'API delle attività
export type NotificationEventType = 'TASK_CREATED' | 'TASK_UPDATED';

/**
 * La forma del corpo JSON che l'API delle attività invia a POST /notify.
 * Questo è il contratto inter-servizio — deve rimanere sincronizzato con
 * la forma del payload che il server API costruisce quando chiama questo service.
 *
 * Piano: sezione Contratti API
 */
export interface NotificationPayload {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
}

/**
 * Rappresentazione interna dell'evento, estesa con il timestamp di quando
 * la notifica è stata ricevuta da questo service.
 *
 * Implementa RF-03: tutti i log devono includere il tipo di evento, l'ID attività e il timestamp.
 */
export interface NotificationEvent {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
  receivedAt: string; // ISO 8601
}

/**
 * Astrazione del canale di delivery.
 *
 * Implementata da LogDeliveryChannel (sviluppo / test) e
 * EmailDeliveryChannel (produzione). Questa interfaccia è ciò che permette
 * a NotificationService di essere testato con unit test senza inviare email reali.
 *
 * Piano: sezione Panoramica Architetturale
 */
export interface DeliveryChannel {
  deliver(event: NotificationEvent): Promise<void>;
}
