import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
} from 'typeorm';

/**
 * Example subscriber — remove or replace when you add entities.
 * Register via database/subscribers path in TypeORM config.
 */
@EventSubscriber()
export class ExampleSubscriber implements EntitySubscriberInterface {
  beforeInsert(event: InsertEvent<unknown>): void {
    void event;
  }
}
