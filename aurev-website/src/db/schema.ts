import { pgTable, text, timestamp, jsonb, integer, uuid } from "drizzle-orm/pg-core";

export type ProductColor = { name: string; hex: string; image?: string };
export type OrderItem = { productId: string; name: string; image: string; size: string; color: string; quantity: number };

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  tag: text("tag"),
  colors: jsonb("colors").$type<ProductColor[]>().notNull(),
  sizes: jsonb("sizes").$type<string[]>().notNull(),
  details: jsonb("details").$type<string[]>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  requestKey: uuid("request_key").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address").notNull(),
  city: text("city").notNull(),
  postalCode: text("postal_code"),
  country: text("country"),
  notes: text("notes"),
  paymentMethod: text("payment_method").notNull(),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  status: text("status").notNull().default("request_received"),
  notificationStatus: text("notification_status").notNull().default("manual"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subscribers = pgTable("subscribers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
