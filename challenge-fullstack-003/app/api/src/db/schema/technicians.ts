import { pgTable, text, boolean, timestamp } from 'drizzle-orm/pg-core';

export const technicians = pgTable('technicians', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    specialties: text('specialties').array().notNull(),
    active: boolean('active').notNull().default(true),
});
