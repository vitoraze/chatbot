import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /**
   * Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user.
   * This mirrors the Manus account and should be used for authentication lookups.
   */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * University Decision Assessment Session
 * Stores the conversation history and assessment results for each user
 */
export const assessmentSessions = mysqlTable("assessmentSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  language: varchar("language", { length: 10 }).default("en").notNull(), // "en" or "de"
  status: mysqlEnum("status", ["in_progress", "completed"]).default("in_progress").notNull(),
  
  // Assessment responses stored as JSON
  // Structure: { learningStyle: string, careerGoals: string[], preferences: {...}, ... }
  responses: json("responses"),
  
  // Final recommendation
  recommendedType: mysqlEnum("recommendedType", ["uni", "haw", "undecided"]),
  recommendedUniversities: json("recommendedUniversities"), // Array of university recommendations
  explanation: text("explanation"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AssessmentSession = typeof assessmentSessions.$inferSelect;
export type InsertAssessmentSession = typeof assessmentSessions.$inferInsert;

/**
 * Conversation Messages
 * Stores individual messages in the assessment conversation
 */
export const conversationMessages = mysqlTable("conversationMessages", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  messageIndex: int("messageIndex").notNull(), // Order of messages in conversation
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConversationMessage = typeof conversationMessages.$inferSelect;
export type InsertConversationMessage = typeof conversationMessages.$inferInsert;

/**
 * Assessment Leads
 * Stores name and email from users who complete assessment without login
 */
export const assessmentLeads = mysqlTable("assessmentLeads", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  language: varchar("language", { length: 10 }).default("en").notNull(),
  recommendedType: mysqlEnum("recommendedType", ["uni", "haw", "undecided"]),
  recommendedUniversities: json("recommendedUniversities"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AssessmentLead = typeof assessmentLeads.$inferSelect;
export type InsertAssessmentLead = typeof assessmentLeads.$inferInsert;

