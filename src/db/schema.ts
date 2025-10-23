import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull(),
  name: text('name').notNull(),
  nfcId: text('nfc_id'),
  businessName: text('business_name'),
  createdAt: text('created_at').notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  merchantId: integer('merchant_id').notNull().references(() => users.id),
  amount: real('amount').notNull(),
  points: integer('points').notNull(),
  type: text('type').notNull(),
  status: text('status').notNull(),
  items: text('items').notNull(),
  nfcId: text('nfc_id').notNull(),
  createdAt: text('created_at').notNull(),
});

export const loyaltyPoints = sqliteTable('loyalty_points', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().unique().references(() => users.id),
  points: integer('points').notNull().default(0),
  tier: text('tier').notNull(),
  lifetimePoints: integer('lifetime_points').notNull().default(0),
  updatedAt: text('updated_at').notNull(),
});

export const rewards = sqliteTable('rewards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  pointsRequired: integer('points_required').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  available: integer('available', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull(),
});