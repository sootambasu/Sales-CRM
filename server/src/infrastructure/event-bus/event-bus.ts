// ─── Event Bus ────────────────────────────────────────────────────────────────
// In-process event bus for decoupling domain services from platform engines.
// Designed to be swapped for Redis Pub/Sub or RabbitMQ in production.
// ──────────────────────────────────────────────────────────────────────────────

import { DomainEvent, DomainEventType } from './domain-events';
import logger from '../../shared/utils/logger';

// ── Handler Interface ────────────────────────────────────────────────────────
export interface IEventHandler<T extends DomainEvent = DomainEvent> {
    handle(event: T): Promise<void>;
}

// ── Event Bus Interface ──────────────────────────────────────────────────────
export interface IEventBus {
    subscribe<T extends DomainEvent>(
        eventType: DomainEventType,
        handler: IEventHandler<T>
    ): void;

    publish(event: DomainEvent): Promise<void>;
}

// ── In-Process Implementation ────────────────────────────────────────────────
// Synchronous, single-process. Handlers run sequentially.
// Swap with RedisEventBus for horizontal scaling.
export class InProcessEventBus implements IEventBus {
    private handlers = new Map<string, Set<IEventHandler>>();
    private wildcardHandlers = new Set<IEventHandler>();

    subscribe<T extends DomainEvent>(
        eventType: DomainEventType | '*',
        handler: IEventHandler<T>
    ): void {
        if (eventType === '*') {
            this.wildcardHandlers.add(handler as IEventHandler);
            logger.info(`[EventBus] Wildcard handler registered: ${handler.constructor.name}`);
            return;
        }

        if (!this.handlers.has(eventType)) {
            this.handlers.set(eventType, new Set());
        }
        this.handlers.get(eventType)!.add(handler as IEventHandler);
        logger.info(`[EventBus] Handler registered for ${eventType}: ${handler.constructor.name}`);
    }

    async publish(event: DomainEvent): Promise<void> {
        const startTime = Date.now();

        logger.debug(`[EventBus] Publishing ${event.eventType}`, {
            entityType: event.entityType,
            entityId: event.entityId,
            tenantId: event.tenantId,
        });

        // Type-specific handlers
        const handlers = this.handlers.get(event.eventType) || new Set();
        for (const handler of handlers) {
            try {
                await handler.handle(event);
            } catch (err) {
                logger.error(`[EventBus] Handler failed for ${event.eventType}`, {
                    handler: handler.constructor.name,
                    error: (err as Error).message,
                    eventId: event.eventId,
                });
                // Don't rethrow — other handlers should still execute
            }
        }

        // Wildcard handlers (e.g., field audit interceptor)
        for (const handler of this.wildcardHandlers) {
            try {
                await handler.handle(event);
            } catch (err) {
                logger.error(`[EventBus] Wildcard handler failed`, {
                    handler: handler.constructor.name,
                    error: (err as Error).message,
                    eventId: event.eventId,
                });
            }
        }

        const elapsed = Date.now() - startTime;
        if (elapsed > 500) {
            logger.warn(`[EventBus] Slow event processing: ${event.eventType} took ${elapsed}ms`, {
                eventId: event.eventId,
                handlerCount: handlers.size + this.wildcardHandlers.size,
            });
        }
    }

    getHandlerCount(eventType?: string): number {
        if (eventType) {
            return (this.handlers.get(eventType)?.size || 0) + this.wildcardHandlers.size;
        }
        let total = this.wildcardHandlers.size;
        for (const handlers of this.handlers.values()) {
            total += handlers.size;
        }
        return total;
    }
}
