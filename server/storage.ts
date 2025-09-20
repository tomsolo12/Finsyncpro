import { 
  users, 
  workflows, 
  templates, 
  reportQueries,
  reportRuns,
  auditLogs,
  type User, 
  type InsertUser, 
  type Workflow, 
  type Template,
  type ReportQuery,
  type InsertReportQuery,
  type ReportRun,
  type InsertReportRun
} from "@shared/schema";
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
  
  // Report query operations
  getReportQuery(id: number): Promise<ReportQuery | undefined>;
  getAllReportQueries(): Promise<ReportQuery[]>;
  getReportQueriesByUser(userId: number): Promise<ReportQuery[]>;
  createReportQuery(query: InsertReportQuery): Promise<ReportQuery>;
  updateReportQuery(id: number, queryData: Partial<ReportQuery>): Promise<ReportQuery | undefined>;
  deleteReportQuery(id: number): Promise<boolean>;
  
  // Report run operations
  getReportRun(id: number): Promise<ReportRun | undefined>;
  getReportRunsByQuery(queryId: number): Promise<ReportRun[]>;
  createReportRun(run: InsertReportRun): Promise<ReportRun>;
  updateReportRun(id: number, runData: Partial<ReportRun>): Promise<ReportRun | undefined>;
  
  // Raw SQL execution for reports (with security controls)
  executeQuery(sql: string, params: any[], userId: number): Promise<{ rows: any[], rowCount: number }>;
  
  // Session store for authentication
  sessionStore: connectPg.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: connectPg.SessionStore;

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
    return result.rowCount !== null && result.rowCount > 0;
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
    return result.rowCount !== null && result.rowCount > 0;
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
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Workflow step operations
  async getAllWorkflowSteps(): Promise<any[]> {
    // Return comprehensive financial automation workflow steps
    return [
      // Triggers
      {
        id: "trigger-schedule",
        name: "Schedule Trigger",
        type: "trigger",
        category: "triggers",
        description: "Start workflow on a scheduled basis (daily, weekly, monthly)",
        icon: "calendar",
        config: { triggerType: "schedule" }
      },
      {
        id: "trigger-file-upload",
        name: "File Upload Trigger", 
        type: "trigger",
        category: "triggers",
        description: "Trigger when a financial document is uploaded",
        icon: "file-text",
        config: { triggerType: "fileUpload" }
      },
      {
        id: "trigger-threshold",
        name: "Threshold Trigger",
        type: "trigger", 
        category: "triggers",
        description: "Trigger when amount exceeds specified threshold",
        icon: "dollar-sign",
        config: { triggerType: "threshold" }
      },
      {
        id: "trigger-email",
        name: "Email Trigger",
        type: "trigger",
        category: "triggers", 
        description: "Trigger workflow from incoming email",
        icon: "mail",
        config: { triggerType: "email" }
      },

      // Actions
      {
        id: "action-calculate",
        name: "Calculate Values",
        type: "action",
        category: "calculations",
        description: "Perform financial calculations and formulas",
        icon: "calculator",
        config: { actionType: "calculate" }
      },
      {
        id: "action-generate-report",
        name: "Generate Report", 
        type: "action",
        category: "reports",
        description: "Create financial reports and statements",
        icon: "file-text",
        config: { actionType: "generateReport" }
      },
      {
        id: "action-process-payment",
        name: "Process Payment",
        type: "action",
        category: "payments",
        description: "Process payments and transactions",
        icon: "credit-card",
        config: { actionType: "processPayment" }
      },
      {
        id: "action-update-record",
        name: "Update Records",
        type: "action",
        category: "data",
        description: "Update financial records in database",
        icon: "database",
        config: { actionType: "updateRecord" }
      },
      {
        id: "action-analyze-data",
        name: "Analyze Data",
        type: "action",
        category: "analysis",
        description: "Perform financial data analysis",
        icon: "trending-up",
        config: { actionType: "analyzeData" }
      },

      // Conditions
      {
        id: "condition-amount",
        name: "Amount Condition",
        type: "condition",
        category: "conditions",
        description: "Check if amount meets specified criteria",
        icon: "dollar-sign",
        config: { conditionType: "amount" }
      },
      {
        id: "condition-approval",
        name: "Approval Required",
        type: "condition",
        category: "approvals",
        description: "Check if required approvals are obtained",
        icon: "file-check",
        config: { conditionType: "approval" }
      },
      {
        id: "condition-user-role",
        name: "User Role Check",
        type: "condition",
        category: "security",
        description: "Verify user has required role or permissions",
        icon: "users",
        config: { conditionType: "userRole" }
      },
      {
        id: "condition-date",
        name: "Date Condition",
        type: "condition",
        category: "conditions",
        description: "Check date criteria (due dates, periods)",
        icon: "calendar",
        config: { conditionType: "date" }
      },

      // Notifications
      {
        id: "notification-email",
        name: "Email Notification",
        type: "notification",
        category: "notifications",
        description: "Send email notifications to stakeholders",
        icon: "mail",
        config: { notificationType: "email" }
      },
      {
        id: "notification-sms",
        name: "SMS Notification",
        type: "notification",
        category: "notifications",
        description: "Send SMS alerts for urgent notifications",
        icon: "phone",
        config: { notificationType: "sms" }
      },
      {
        id: "notification-slack",
        name: "Slack Notification",
        type: "notification",
        category: "notifications",
        description: "Send notifications to Slack channels",
        icon: "message-square",
        config: { notificationType: "slack" }
      },
      {
        id: "notification-teams",
        name: "Teams Notification",
        type: "notification",
        category: "notifications",
        description: "Send notifications to Microsoft Teams",
        icon: "users",
        config: { notificationType: "teams" }
      },

      // Data Transformations
      {
        id: "transform-filter",
        name: "Filter Data",
        type: "dataTransform",
        category: "data",
        description: "Filter financial data based on criteria",
        icon: "filter",
        config: { transformType: "filter" }
      },
      {
        id: "transform-aggregate",
        name: "Aggregate Data",
        type: "dataTransform",
        category: "data",
        description: "Sum, average, or group financial data",
        icon: "calculator",
        config: { transformType: "aggregate" }
      },
      {
        id: "transform-map",
        name: "Map Data",
        type: "dataTransform",
        category: "data",
        description: "Transform data format and structure",
        icon: "shuffle",
        config: { transformType: "map" }
      },
      {
        id: "transform-join",
        name: "Join Data",
        type: "dataTransform",
        category: "data",
        description: "Combine data from multiple sources",
        icon: "database",
        config: { transformType: "join" }
      }
    ];
  }

  // Report query operations
  async getReportQuery(id: number): Promise<ReportQuery | undefined> {
    const [query] = await db.select().from(reportQueries).where(eq(reportQueries.id, id));
    return query || undefined;
  }

  async getAllReportQueries(): Promise<ReportQuery[]> {
    return await db.select().from(reportQueries);
  }

  async getReportQueriesByUser(userId: number): Promise<ReportQuery[]> {
    return await db.select().from(reportQueries).where(eq(reportQueries.createdBy, userId));
  }

  async createReportQuery(queryData: InsertReportQuery): Promise<ReportQuery> {
    const [query] = await db
      .insert(reportQueries)
      .values(queryData)
      .returning();
    return query;
  }

  async updateReportQuery(id: number, queryData: Partial<ReportQuery>): Promise<ReportQuery | undefined> {
    const [query] = await db
      .update(reportQueries)
      .set({ ...queryData, updatedAt: new Date() })
      .where(eq(reportQueries.id, id))
      .returning();
    return query || undefined;
  }

  async deleteReportQuery(id: number): Promise<boolean> {
    const result = await db.delete(reportQueries).where(eq(reportQueries.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Report run operations
  async getReportRun(id: number): Promise<ReportRun | undefined> {
    const [run] = await db.select().from(reportRuns).where(eq(reportRuns.id, id));
    return run || undefined;
  }

  async getReportRunsByQuery(queryId: number): Promise<ReportRun[]> {
    return await db.select().from(reportRuns).where(eq(reportRuns.queryId, queryId));
  }

  async createReportRun(runData: InsertReportRun): Promise<ReportRun> {
    const [run] = await db
      .insert(reportRuns)
      .values(runData)
      .returning();
    return run;
  }

  async updateReportRun(id: number, runData: Partial<ReportRun>): Promise<ReportRun | undefined> {
    const [run] = await db
      .update(reportRuns)
      .set(runData)
      .where(eq(reportRuns.id, id))
      .returning();
    return run || undefined;
  }

  // Raw SQL execution for reports (with security controls)
  async executeQuery(sql: string, params: any[], userId: number): Promise<{ rows: any[], rowCount: number }> {
    try {
      // This will be enhanced with security controls in the routes layer
      // For now, execute the query directly
      const result = await pool.query(sql, params);
      
      // Log the query execution
      await this.logQueryExecution(sql, userId, result.rowCount || 0);
      
      return {
        rows: result.rows,
        rowCount: result.rowCount || 0
      };
    } catch (error) {
      console.error('Query execution error:', error);
      throw error;
    }
  }

  private async logQueryExecution(sql: string, userId: number, rowCount: number) {
    // Log to audit table for compliance
    try {
      await db.insert(auditLogs).values({
        action: 'QUERY_EXECUTION',
        user: userId,
        details: `SQL Query executed: ${sql.substring(0, 100)}${sql.length > 100 ? '...' : ''}`,
        status: 'success',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to log query execution:', error);
    }
  }
}

export const storage = new DatabaseStorage();