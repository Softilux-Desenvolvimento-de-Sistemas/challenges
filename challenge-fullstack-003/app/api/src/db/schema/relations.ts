import { relations } from 'drizzle-orm';
import { serviceOrders } from './service-orders';
import { customers } from './customers';
import { technicians } from './technicians';
import { serviceOrderItems } from './service-order-items';

export const serviceOrdersRelations = relations(serviceOrders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [serviceOrders.customerId],
    references: [customers.id],
  }),
  technician: one(technicians, {
    fields: [serviceOrders.technicianId],
    references: [technicians.id],
  }),
  items: many(serviceOrderItems),
}));

export const serviceOrderItemsRelations = relations(serviceOrderItems, ({ one }) => ({
  serviceOrder: one(serviceOrders, {
    fields: [serviceOrderItems.serviceOrderId],
    references: [serviceOrders.id],
  }),
}));