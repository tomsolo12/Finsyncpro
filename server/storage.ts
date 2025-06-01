import { users, workflows, templates, type User, type InsertUser, type Workflow, type Template } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  
  // Workflow operations
  getWorkflow(id: number): Promise<Workflow | undefined>;
  getAllWorkflows(): Promise<Workflow[]>;
  createWorkflow(workflow: Partial<Workflow>): Promise<Workflow>;
  updateWorkflow(id: number, workflowData: Partial<Workflow>): Promise<Workflow | undefined>;
  deleteWorkflow(id: number): Promise<boolean>;
  
  // Template operations
  getTemplate(id: number): Promise<Template | undefined>;
  getAllTemplates(): Promise<Template[]>;
  getTemplatesByCategory(category: string): Promise<Template[]>;
  createTemplate(template: Partial<Template>): Promise<Template>;
  updateTemplate(id: number, templateData: Partial<Template>): Promise<Template | undefined>;
  deleteTemplate(id: number): Promise<boolean>;
  
  // Workflow step operations
  getAllWorkflowSteps(): Promise<any[]>;
  
  // Session store for authentication
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount > 0;
  }

  // Workflow operations
  async getWorkflow(id: number): Promise<Workflow | undefined> {
    const [workflow] = await db.select().from(workflows).where(eq(workflows.id, id));
    return workflow || undefined;
  }

  async getAllWorkflows(): Promise<Workflow[]> {
    return await db.select().from(workflows);
  }

  async createWorkflow(workflowData: Partial<Workflow>): Promise<Workflow> {
    const [workflow] = await db
      .insert(workflows)
      .values({
        name: workflowData.name || "",
        description: workflowData.description,
        status: workflowData.status || "scheduled",
        progress: workflowData.progress || 0,
        nextRun: workflowData.nextRun,
        lastRun: workflowData.lastRun,
        createdBy: workflowData.createdBy,
        config: workflowData.config,
      })
      .returning();
    return workflow;
  }

  async updateWorkflow(id: number, workflowData: Partial<Workflow>): Promise<Workflow | undefined> {
    const [workflow] = await db
      .update(workflows)
      .set({ ...workflowData, updatedAt: new Date() })
      .where(eq(workflows.id, id))
      .returning();
    return workflow || undefined;
  }

  async deleteWorkflow(id: number): Promise<boolean> {
    const result = await db.delete(workflows).where(eq(workflows.id, id));
    return result.rowCount > 0;
  }

  // Template operations
  async getTemplate(id: number): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template || undefined;
  }

  async getAllTemplates(): Promise<Template[]> {
    return await db.select().from(templates);
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    return await db.select().from(templates).where(eq(templates.category, category));
  }

  async createTemplate(templateData: Partial<Template>): Promise<Template> {
    const [template] = await db
      .insert(templates)
      .values({
        name: templateData.name || "",
        description: templateData.description,
        category: templateData.category,
        tags: templateData.tags,
        createdBy: templateData.createdBy,
      })
      .returning();
    return template;
  }

  async updateTemplate(id: number, templateData: Partial<Template>): Promise<Template | undefined> {
    const [template] = await db
      .update(templates)
      .set({ ...templateData, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();
    return template || undefined;
  }

  async deleteTemplate(id: number): Promise<boolean> {
    const result = await db.delete(templates).where(eq(templates.id, id));
    return result.rowCount > 0;
  }

  // Workflow step operations
  async getAllWorkflowSteps(): Promise<any[]> {
    // Return hardcoded workflow steps for now - these could be stored in DB later
    return [
      {
        id: "trigger-webhook",
        name: "Webhook Trigger",
        type: "trigger",
        category: "triggers",
        description: "Triggers workflow when a webhook is received",
        icon: "globe"
      },
      {
        id: "action-email",
        name: "Send Email",
        type: "action", 
        category: "notifications",
        description: "Send an email notification",
        icon: "mail"
      },
      {
        id: "condition-amount",
        name: "Amount Check",
        type: "condition",
        category: "conditions", 
        description: "Check if amount meets criteria",
        icon: "dollar-sign"
      },
      {
        id: "transform-data",
        name: "Transform Data",
        type: "dataTransform",
        category: "data",
        description: "Transform and format data",
        icon: "shuffle"
      }
    ];
  }
}

export const storage = new DatabaseStorage();