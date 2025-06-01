import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define role enum for user types
const UserRole = z.enum(["admin", "finance_manager", "analyst"]);
type UserRole = z.infer<typeof UserRole>;

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("analyst"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
}).extend({
  role: z.string().optional(),
});

// Define other models
export const templates = pgTable("templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  tags: text("tags").array(),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workflows = pgTable("workflows", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  status: text("status").notNull().default("scheduled"),
  progress: integer("progress").notNull().default(0),
  nextRun: text("next_run"),
  lastRun: text("last_run"),
  createdBy: integer("created_by").references(() => users.id),
  config: jsonb("config").$type<z.infer<typeof WorkflowConfig>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Define the config structure for the workflow builder
export const WorkflowNodeType = z.enum([
  "trigger", 
  "action", 
  "condition", 
  "dataTransform", 
  "notification"
]);

export const WorkflowNodeConfig = z.object({
  id: z.string(),
  type: WorkflowNodeType,
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: z.record(z.any()),
});

export const WorkflowEdgeConfig = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional(),
  targetHandle: z.string().optional(),
});

export const WorkflowConfig = z.object({
  nodes: z.array(WorkflowNodeConfig),
  edges: z.array(WorkflowEdgeConfig),
});

// Create workflow steps table to store all available workflow step types
export const workflowSteps = pgTable("workflow_steps", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  config: jsonb("config"),
  icon: text("icon"),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category"),
  format: text("format"),
  lastGenerated: text("last_generated"),
  frequency: text("frequency"),
  recipients: text("recipients"),
  createdBy: integer("created_by").references(() => users.id),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  user: integer("user").references(() => users.id),
  details: text("details"),
  status: text("status"),
  timestamp: text("timestamp").notNull(),
});

// Export types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type Workflow = typeof workflows.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
