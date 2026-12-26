import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const retailOrders = pgTable("retail_orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull().default(""),
  delivery: text("delivery").notNull(),
  comment: text("comment").notNull().default(""),
  items: jsonb("items").notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("new"),
  notificationStatus: jsonb("notification_status"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const wholesaleRequests = pgTable("wholesale_requests", {
  id: serial("id").primaryKey(),
  requestNumber: text("request_number").notNull().unique(),
  organization: text("organization").notNull(),
  contactName: text("contact_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  productId: text("product_id").notNull(),
  colorId: text("color_id").notNull(),
  sizeRun: jsonb("size_run").notNull(),
  quantity: integer("quantity").notNull(),
  deadline: text("deadline").notNull(),
  comment: text("comment").notNull().default(""),
  estimate: jsonb("estimate").notNull(),
  attachments: jsonb("attachments").notNull().default([]),
  status: text("status").notNull().default("new"),
  notificationStatus: jsonb("notification_status"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
