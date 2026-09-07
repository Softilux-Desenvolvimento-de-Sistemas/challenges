import { pgTable, serial, text, integer } from 'drizzle-orm/pg-core';
import { serviceOrders } from './service-orders';

export const serviceOrderItems = pgTable('service_order_items', {
  id: serial('id').primaryKey(),
  serviceOrderId: text('service_order_id').notNull().references(() => serviceOrders.id),
  description: text('description').notNull(),
  quantity: integer('quantity').notNull(),
  unitPriceInCents: integer('unit_price_in_cents').notNull(),
});