import {
  sqliteTable,
  integer,
  text,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export const cases = sqliteTable("cases", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  officerName: text("officer_name").notNull().default(""),
  priority: text("priority").notNull().default("Medium"),
  status: text("status").notNull().default("Open"),
  riskScore: integer("risk_score").notNull().default(0),
  confidence: integer("confidence").notNull().default(0),
  report: text("report", { mode: "json" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export const evidence = sqliteTable("evidence", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  caseId: integer("case_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull().default("image"),
  size: integer("size").notNull().default(0),
  url: text("url"),
  content: text("content"),
  extractedText: text("extracted_text"),
  metadata: text("metadata", { mode: "json" }),
  analysis: text("analysis", { mode: "json" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export const entities = sqliteTable("entities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  caseId: integer("case_id").notNull(),
  evidenceId: integer("evidence_id").notNull(),
  type: text("type").notNull(),
  value: text("value").notNull(),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  caseId: integer("case_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()).notNull(),
});

export type User = typeof users.$inferSelect;
export type Case = typeof cases.$inferSelect;
export type Evidence = typeof evidence.$inferSelect;
export type EntityRow = typeof entities.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
