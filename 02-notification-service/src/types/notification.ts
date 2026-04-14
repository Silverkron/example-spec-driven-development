/**
 * Notification domain types for the Taskly Notification Service.
 *
 * The most important type here is NotificationPayload — it defines the
 * inter-service contract between the Task API and this service. Changing
 * it requires a coordinated update on both sides.
 *
 * See spec: .specify/specs/001-notification-service/spec.md
 * See plan: .specify/specs/001-notification-service/plan.md — Data Model section
 */

// FR-02: valid event types sent by the task API
export type NotificationEventType = 'TASK_CREATED' | 'TASK_UPDATED';

/**
 * The shape of the JSON body the task API sends to POST /notify.
 * This is the inter-service contract — it must stay in sync with
 * the payload shape the API server constructs when calling this service.
 *
 * See plan.md — API Contracts section
 */
export interface NotificationPayload {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
}

/**
 * Internal event representation, extended with the timestamp of when
 * the notification was received by this service.
 *
 * Implements FR-03: all log entries must include the event type, task ID, and timestamp.
 */
export interface NotificationEvent {
  eventType: NotificationEventType;
  taskId: string;
  taskTitle: string;
  newStatus: string;
  receivedAt: string; // ISO 8601
}

/**
 * Delivery channel abstraction.
 *
 * Implemented by LogDeliveryChannel (development / tests) and
 * EmailDeliveryChannel (production). This interface is what allows
 * the NotificationService to be unit-tested without sending real emails.
 *
 * See plan.md — Architecture Overview
 */
export interface DeliveryChannel {
  deliver(event: NotificationEvent): Promise<void>;
}
