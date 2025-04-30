import { users, type User, type InsertUser, type Workflow, type Template } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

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
  sessionStore: any; // Using any type to avoid TS issues
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private workflows: Map<number, Workflow>;
  private templates: Map<number, Template>;
  private workflowSteps: any[];
  currentId: number;
  workflowId: number;
  templateId: number;
  sessionStore: any; // Using any to fix type issues

  constructor() {
    this.users = new Map();
    this.workflows = new Map();
    this.templates = new Map();
    this.workflowSteps = [];
    this.currentId = 1;
    this.workflowId = 1;
    this.templateId = 1;
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
    
    // Create default admin user for demo purposes
    this.createUser({
      username: "admin",
      password: "admin123", // This would be hashed in a real implementation
      role: "admin"
    });
    
    // Initialize workflow steps
    this.initWorkflowSteps();
    
    // Initialize default templates
    this.initTemplates();
  }
  
  // Initialize predefined templates
  private initTemplates() {
    const templates = [
      {
        name: "Monthly Financial Close",
        description: "Automates end-of-month accounting procedures and reconciliations.",
        category: "Accounting",
        tags: ["Accounting", "Month-End", "Reconciliation"],
        createdBy: 1
      },
      {
        name: "Expense Approval Workflow",
        description: "Multi-level approval process for expense claims with automated notifications.",
        category: "Approvals",
        tags: ["Expenses", "Approvals", "Workflow"],
        createdBy: 1
      },
      {
        name: "Budget Variance Analysis",
        description: "Compare actual vs budgeted figures with automated alerts for significant variances.",
        category: "Budgeting",
        tags: ["Budget", "Analysis", "Reporting"],
        createdBy: 1
      },
      {
        name: "Financial Statement Generator",
        description: "Automatically compiles balance sheets, income statements, and cash flow statements.",
        category: "Reporting",
        tags: ["Financial Statements", "Reporting", "Compliance"],
        createdBy: 1
      },
      {
        name: "Tax Filing Preparation",
        description: "Gathers and organizes data for quarterly and annual tax filings.",
        category: "Compliance",
        tags: ["Tax", "Compliance", "Quarterly"],
        createdBy: 1
      },
      {
        name: "Accounts Receivable Aging",
        description: "Tracks and categorizes outstanding customer payments with automatic follow-up.",
        category: "Accounting",
        tags: ["AR", "Collections", "Cash Flow"],
        createdBy: 1
      }
    ];
    
    templates.forEach(template => {
      const id = this.templateId++;
      const newTemplate = {
        id,
        name: template.name,
        description: template.description || "",
        category: template.category || "Other",
        tags: template.tags || [],
        createdBy: template.createdBy || 1
      } as Template;
      
      this.templates.set(id, newTemplate);
    });
  }
  
  // Initialize predefined workflow steps
  private initWorkflowSteps() {
    this.workflowSteps = [
      {
        id: 1,
        name: "Schedule Trigger",
        type: "trigger",
        description: "Starts the workflow on a scheduled basis",
        category: "Triggers",
        icon: "Clock",
        config: {
          schedule: {
            type: "string",
            label: "Schedule",
            description: "Cron expression or frequency",
            default: "0 9 * * 1-5"
          }
        }
      },
      {
        id: 2,
        name: "Email Trigger",
        type: "trigger",
        description: "Starts the workflow when an email is received",
        category: "Triggers",
        icon: "Mail",
        config: {
          emailFilter: {
            type: "string",
            label: "Email Filter",
            description: "Filter for incoming emails",
            default: ""
          }
        }
      },
      {
        id: 3,
        name: "File Import",
        type: "action",
        description: "Import data from Excel, CSV, or other file formats",
        category: "Data",
        icon: "FileSpreadsheet",
        config: {
          fileType: {
            type: "select",
            label: "File Type",
            options: ["Excel", "CSV", "PDF", "XML"],
            default: "Excel"
          },
          location: {
            type: "string",
            label: "File Location",
            default: ""
          }
        }
      },
      {
        id: 4,
        name: "Database Query",
        type: "action",
        description: "Execute a database query",
        category: "Data",
        icon: "Database",
        config: {
          query: {
            type: "text",
            label: "SQL Query",
            default: "SELECT * FROM table"
          }
        }
      },
      {
        id: 5,
        name: "Email Notification",
        type: "notification",
        description: "Send an email notification",
        category: "Notifications",
        icon: "Mail",
        config: {
          recipients: {
            type: "string",
            label: "Recipients",
            default: ""
          },
          subject: {
            type: "string",
            label: "Subject",
            default: ""
          },
          body: {
            type: "text",
            label: "Body",
            default: ""
          }
        }
      },
      {
        id: 6,
        name: "Condition",
        type: "condition",
        description: "Add a conditional branch in the workflow",
        category: "Flow Control",
        icon: "GitBranch",
        config: {
          condition: {
            type: "string",
            label: "Condition",
            default: ""
          }
        }
      },
      {
        id: 7,
        name: "Data Transform",
        type: "dataTransform",
        description: "Transform data format or structure",
        category: "Data",
        icon: "RefreshCw",
        config: {
          transformation: {
            type: "text",
            label: "Transformation Script",
            default: ""
          }
        }
      },
      {
        id: 8,
        name: "Approval Request",
        type: "action",
        description: "Request approval from specified users",
        category: "Flow Control",
        icon: "CheckSquare",
        config: {
          approvers: {
            type: "string",
            label: "Approvers",
            default: ""
          },
          message: {
            type: "text",
            label: "Request Message",
            default: ""
          }
        }
      }
    ];
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const role = insertUser.role || 'analyst'; // Default role if not provided
    const user: User = { ...insertUser, id, role };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) {
      return undefined;
    }
    
    const updatedUser = { ...existingUser, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: number): Promise<boolean> {
    return this.users.delete(id);
  }
  
  // Workflow methods
  async getWorkflow(id: number): Promise<Workflow | undefined> {
    return this.workflows.get(id);
  }
  
  async getAllWorkflows(): Promise<Workflow[]> {
    return Array.from(this.workflows.values());
  }
  
  async createWorkflow(workflow: Partial<Workflow>): Promise<Workflow> {
    const id = this.workflowId++;
    const now = new Date().toISOString();
    const defaultConfig = { nodes: [], edges: [] };
    
    // Create a complete workflow object with defaults
    const newWorkflow = {
      id,
      name: workflow.name || "Untitled Workflow",
      description: workflow.description || "",
      status: workflow.status || "scheduled",
      progress: workflow.progress || 0,
      nextRun: workflow.nextRun || "Not scheduled",
      lastRun: workflow.lastRun || "Never",
      createdBy: workflow.createdBy || 1,
      config: workflow.config || defaultConfig
    } as Workflow;
    
    this.workflows.set(id, newWorkflow);
    return newWorkflow;
  }
  
  async updateWorkflow(id: number, workflowData: Partial<Workflow>): Promise<Workflow | undefined> {
    const existingWorkflow = this.workflows.get(id);
    if (!existingWorkflow) {
      return undefined;
    }
    
    const updatedWorkflow = { ...existingWorkflow, ...workflowData };
    this.workflows.set(id, updatedWorkflow);
    return updatedWorkflow;
  }
  
  async deleteWorkflow(id: number): Promise<boolean> {
    return this.workflows.delete(id);
  }
  
  async getAllWorkflowSteps(): Promise<any[]> {
    return this.workflowSteps;
  }
  
  // Template methods
  async getTemplate(id: number): Promise<Template | undefined> {
    return this.templates.get(id);
  }
  
  async getAllTemplates(): Promise<Template[]> {
    return Array.from(this.templates.values());
  }
  
  async getTemplatesByCategory(category: string): Promise<Template[]> {
    return Array.from(this.templates.values()).filter(
      template => template.category === category
    );
  }
  
  async createTemplate(template: Partial<Template>): Promise<Template> {
    const id = this.templateId++;
    
    // Create a complete template object with defaults
    const newTemplate = {
      id,
      name: template.name || "Untitled Template",
      description: template.description || "",
      category: template.category || "Other",
      tags: template.tags || [],
      createdBy: template.createdBy || 1
    } as Template;
    
    this.templates.set(id, newTemplate);
    return newTemplate;
  }
  
  async updateTemplate(id: number, templateData: Partial<Template>): Promise<Template | undefined> {
    const existingTemplate = this.templates.get(id);
    if (!existingTemplate) {
      return undefined;
    }
    
    const updatedTemplate = { ...existingTemplate, ...templateData };
    this.templates.set(id, updatedTemplate);
    return updatedTemplate;
  }
  
  async deleteTemplate(id: number): Promise<boolean> {
    return this.templates.delete(id);
  }
}

export const storage = new MemStorage();
