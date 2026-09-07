import { pgTable, pgEnum, text, integer, timestamp } from 'drizzle-orm/pg-core';
import { customers } from './customers';
import { technicians } from './technicians';

export const statusEnum = pgEnum('service_order_status', [
  'draft',
  'open',
  'in_progress',
  'blocked',
  'done',
  'cancelled',
]);

export const priorityEnum = pgEnum('service_order_priority', [
  'low',
  'medium',
  'high',
  'urgent',
]);

export const serviceOrders = pgTable('service_orders', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  customerId: text('customer_id').notNull().references(() => customers.id),
  technicianId: text('technician_id').references(() => technicians.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  priority: priorityEnum('priority').notNull(),
  status: statusEnum('status').notNull(),
  openedAt: timestamp('opened_at', { withTimezone: true, mode: 'string' }).notNull(),
  scheduledFor: timestamp('scheduled_for', { withTimezone: true, mode: 'string' }),
  closedAt: timestamp('closed_at', { withTimezone: true, mode: 'string' }),
  totalInCents: integer('total_in_cents').notNull().default(0),
});