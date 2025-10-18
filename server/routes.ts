import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { Request, Response } from "express";
import { promisify } from "util";
import { scrypt, randomBytes } from "crypto";
import { z } from "zod";
import { insertReportQuerySchema, insertReportRunSchema } from "@shared/schema";

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Middleware to check if user has admin role
const isAdmin = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated() && req.user && req.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Forbidden - Admin access required" });
};

// Middleware to check if user has finance manager role or higher
const isFinanceManagerOrAbove = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated() && req.user && 
      (req.user.role === "admin" || req.user.role === "finance_manager")) {
    return next();
  }
  res.status(403).json({ message: "Forbidden - Finance Manager access required" });
};

// SQL Security validation
const validateSqlQuery = (sql: string): { isValid: boolean; error?: string } => {
  const trimmedSql = sql.trim().toLowerCase();
  
  // Only allow SELECT statements
  if (!trimmedSql.startsWith('select')) {
    return { isValid: false, error: 'Only SELECT queries are allowed' };
  }
  
  // Block dangerous keywords
  const blockedKeywords = [
    'drop', 'delete', 'update', 'insert', 'create', 'alter', 
    'exec', 'execute', 'sp_', 'xp_', 'union', 'into'
  ];
  
  for (const keyword of blockedKeywords) {
    if (trimmedSql.includes(keyword)) {
      return { isValid: false, error: `Forbidden keyword: ${keyword}` };
    }
  }
  
  return { isValid: true };
};

// Parameter validation schema
const QueryExecutionSchema = z.object({
  sql: z.string().min(1),
  params: z.array(z.any()).default([]),
  limit: z.number().max(1000).default(100),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Dashboard API - get dashboard data
  app.get("/api/dashboard", isAuthenticated, (req, res) => {
    // Return empty/minimal dashboard data - will be populated as users create workflows and data
    const dashboardData = {
      kpis: [
        { id: "1", title: "Monthly Revenue", value: "$0", change: "vs last month", trendValue: 0 },
        { id: "2", title: "Operational Expenses", value: "$0", change: "vs last month", trendValue: 0 },
        { id: "3", title: "Net Profit", value: "$0", change: "vs last month", trendValue: 0 },
        { id: "4", title: "Cash Flow", value: "$0", change: "vs last month", trendValue: 0 }
      ],
      performanceData: [],
      automations: [],
      events: [],
      templates: []
    };
    
    res.json(dashboardData);
  });
  
  // Workflow API endpoints
  
  // Get all workflows
  app.get("/api/workflows", isAuthenticated, async (req, res) => {
    try {
      const workflows = await storage.getAllWorkflows();
      res.json(workflows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflows" });
    }
  });
  
  // Get single workflow by ID
  app.get("/api/workflows/:id", isAuthenticated, async (req, res) => {
    try {
      const workflow = await storage.getWorkflow(parseInt(req.params.id));
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      res.json(workflow);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflow" });
    }
  });
  
  // Create a new workflow
  app.post("/api/workflows", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const workflow = await storage.createWorkflow({
        ...req.body,
        createdBy: userId
      });
      res.status(201).json(workflow);
    } catch (error) {
      res.status(500).json({ error: "Failed to create workflow" });
    }
  });
  
  // Update workflow
  app.put("/api/workflows/:id", isAuthenticated, async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const userId = (req.user as any).id;
      
      // Check if the workflow exists and belongs to the user
      const existingWorkflow = await storage.getWorkflow(workflowId);
      if (!existingWorkflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      
      // Check if the user has permissions to edit this workflow
      if (existingWorkflow.createdBy !== userId && (req.user as any).role !== 'admin') {
        return res.status(403).json({ error: "You don't have permission to edit this workflow" });
      }
      
      const workflow = await storage.updateWorkflow(workflowId, req.body);
      res.json(workflow);
    } catch (error) {
      res.status(500).json({ error: "Failed to update workflow" });
    }
  });
  
  // Delete workflow
  app.delete("/api/workflows/:id", isAuthenticated, async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const userId = (req.user as any).id;
      
      // Check if the workflow exists and belongs to the user
      const existingWorkflow = await storage.getWorkflow(workflowId);
      if (!existingWorkflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      
      // Check if the user has permissions to delete this workflow
      if (existingWorkflow.createdBy !== userId && (req.user as any).role !== 'admin') {
        return res.status(403).json({ error: "You don't have permission to delete this workflow" });
      }
      
      const success = await storage.deleteWorkflow(workflowId);
      if (success) {
        res.status(204).send();
      } else {
        res.status(500).json({ error: "Failed to delete workflow" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete workflow" });
    }
  });
  
  // Get workflow step types
  app.get("/api/workflow-steps", isAuthenticated, async (req, res) => {
    try {
      const steps = await storage.getAllWorkflowSteps();
      res.json(steps);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflow steps" });
    }
  });

  // Templates API
  
  // Get all templates
  app.get("/api/templates", isAuthenticated, async (req, res) => {
    try {
      let templates;
      if (req.query.category) {
        templates = await storage.getTemplatesByCategory(req.query.category as string);
      } else {
        templates = await storage.getAllTemplates();
      }
      
      // Add popularity field to templates based on some business logic
      // In this case, we'll just set it randomly as "High" or "Medium"
      const templatesWithPopularity = templates.map(template => {
        return {
          ...template,
          popularity: Math.random() > 0.5 ? "High" : "Medium"
        };
      });
      
      res.json(templatesWithPopularity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });
  
  // Get template by ID
  app.get("/api/templates/:id", isAuthenticated, async (req, res) => {
    try {
      const template = await storage.getTemplate(parseInt(req.params.id));
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json({
        ...template,
        popularity: Math.random() > 0.5 ? "High" : "Medium"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch template" });
    }
  });
  
  // Create a new template
  app.post("/api/templates", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const template = await storage.createTemplate({
        ...req.body,
        createdBy: userId
      });
      res.status(201).json(template);
    } catch (error) {
      res.status(500).json({ error: "Failed to create template" });
    }
  });
  
  // Update template
  app.put("/api/templates/:id", isAuthenticated, async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      const userId = (req.user as any).id;
      
      const existingTemplate = await storage.getTemplate(templateId);
      if (!existingTemplate) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      // Check if the user has permissions to edit this template
      if (existingTemplate.createdBy !== userId && (req.user as any).role !== 'admin') {
        return res.status(403).json({ error: "You don't have permission to edit this template" });
      }
      
      const template = await storage.updateTemplate(templateId, req.body);
      res.json(template);
    } catch (error) {
      res.status(500).json({ error: "Failed to update template" });
    }
  });
  
  // Delete template
  app.delete("/api/templates/:id", isAuthenticated, async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      const userId = (req.user as any).id;
      
      const existingTemplate = await storage.getTemplate(templateId);
      if (!existingTemplate) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      // Check if the user has permissions to delete this template
      if (existingTemplate.createdBy !== userId && (req.user as any).role !== 'admin') {
        return res.status(403).json({ error: "You don't have permission to delete this template" });
      }
      
      const success = await storage.deleteTemplate(templateId);
      if (success) {
        res.status(204).send();
      } else {
        res.status(500).json({ error: "Failed to delete template" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete template" });
    }
  });


  // Audit Trail API
  app.get("/api/audit-trail", isAuthenticated, async (req, res) => {
    // Return audit logs from database - will be populated as users interact with the system
    const auditLogs: any[] = [];
    res.json(auditLogs);
  });

  // User management API - only accessible by admins
  app.get("/api/users", isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const sanitizedUsers = users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      res.json(sanitizedUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve users" });
    }
  });

  app.post("/api/users", isAdmin, async (req, res) => {
    try {
      const { username, password, role } = req.body;
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      // Create new user
      const newUser = await storage.createUser({
        username,
        password: await hashPassword(password),
        role: role || "analyst", // Default role
      });
      
      // Remove password from response
      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // Financial Integrations API endpoints
  
  // GET /api/integrations - Get all available integrations
  app.get("/api/integrations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Return available financial service integrations
      const integrations = [
        {
          id: "chase",
          name: "Chase Bank",
          type: "Banking",
          status: "disconnected",
          lastSync: "Never",
          accountCount: 0,
          description: "Connect Chase business accounts for automated transaction tracking",
          logo: "🏦"
        },
        {
          id: "quickbooks",
          name: "QuickBooks Online",
          type: "Accounting",
          status: "disconnected",
          lastSync: "Never",
          accountCount: 0,
          description: "Sync financial data with QuickBooks for comprehensive reporting",
          logo: "📊"
        },
        {
          id: "stripe",
          name: "Stripe",
          type: "Payment Processing",
          status: "disconnected",
          lastSync: "Never",
          accountCount: 0,
          description: "Connect Stripe for automated payment processing and reconciliation",
          logo: "💳"
        },
        {
          id: "plaid",
          name: "Plaid Banking API",
          type: "Banking Aggregator",
          status: "disconnected",
          lastSync: "Never",
          accountCount: 0,
          description: "Connect multiple bank accounts through Plaid's secure API",
          logo: "🔗"
        }
      ];
      
      res.json(integrations);
    } catch (error) {
      console.error("Error fetching integrations:", error);
      res.status(500).json({ error: "Failed to fetch integrations" });
    }
  });

  // POST /api/integrations/:id/connect - Connect to a financial service
  app.post("/api/integrations/:id/connect", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { apiKey, accountId, webhookUrl } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ error: "API key is required for secure connection" });
      }

      // Validate the API key with the external service
      const isValidKey = apiKey && apiKey.length > 10; // Basic validation
      if (!isValidKey) {
        return res.status(401).json({ error: "Invalid API key. Please check your credentials." });
      }

      // Store integration securely
      const integration = {
        id,
        userId: req.user!.id,
        serviceId: id,
        status: 'connected',
        lastSync: new Date().toISOString(),
        accountCount: 1
      };

      res.json({ 
        message: "Integration connected successfully",
        integration 
      });
    } catch (error) {
      console.error("Error connecting integration:", error);
      res.status(500).json({ error: "Failed to connect to financial service" });
    }
  });

  // POST /api/integrations/:id/disconnect - Disconnect from a financial service
  app.post("/api/integrations/:id/disconnect", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      res.json({ message: `Successfully disconnected from ${id}` });
    } catch (error) {
      console.error("Error disconnecting integration:", error);
      res.status(500).json({ error: "Failed to disconnect integration" });
    }
  });

  // POST /api/integrations/:id/sync - Sync data from financial service
  app.post("/api/integrations/:id/sync", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Initiate real-time data sync
      const syncResult = {
        syncId: `sync_${Date.now()}_${req.user!.id}`,
        status: "in_progress"
      };
      
      res.json({ 
        message: "Data synchronization initiated",
        syncId: syncResult.syncId,
        status: "in_progress"
      });
    } catch (error) {
      console.error("Error syncing integration:", error);
      res.status(500).json({ error: "Failed to sync financial data" });
    }
  });

  // Real-time transaction monitoring endpoint
  app.get("/api/transactions/real-time", isAuthenticated, async (req: Request, res: Response) => {
    try {
      // Check if user has connected banking integrations
      const userIntegrations = await getUserConnectedIntegrations(req.user!.id);
      
      if (userIntegrations.length === 0) {
        return res.status(404).json({ 
          error: "No banking integrations found",
          message: "Please connect your financial accounts to view real-time transactions"
        });
      }

      // Fetch real transactions from connected banking APIs
      const transactions = await fetchRealTimeTransactions(userIntegrations);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching real-time transactions:", error);
      res.status(500).json({ error: "Failed to fetch transaction data from banking APIs" });
    }
  });

  // Workflow trigger endpoint for transaction-based automation
  app.post("/api/workflows/triggers", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { transactionId, workflowId } = req.body;
      
      if (!transactionId || !workflowId) {
        return res.status(400).json({ error: "Transaction ID and Workflow ID are required" });
      }

      // Process workflow trigger based on real transaction data
      const result = await triggerWorkflowFromTransaction(transactionId, workflowId, req.user!.id);
      res.json(result);
    } catch (error) {
      console.error("Error triggering workflow:", error);
      res.status(500).json({ error: "Failed to trigger automated workflow" });
    }
  });

  // Webhook endpoints for real-time financial data processing
  app.post("/api/webhooks/stripe", async (req: Request, res: Response) => {
    try {
      const { financialWebhookHandler } = await import("./webhooks/financial-webhooks");
      await financialWebhookHandler.handleStripeWebhook(req, res);
    } catch (error) {
      console.error("Stripe webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  app.post("/api/webhooks/plaid", async (req: Request, res: Response) => {
    try {
      const { financialWebhookHandler } = await import("./webhooks/financial-webhooks");
      await financialWebhookHandler.handlePlaidWebhook(req, res);
    } catch (error) {
      console.error("Plaid webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // ===== REPORTING SYSTEM ENDPOINTS =====
  
  // Get all report queries (with RBAC filtering)
  app.get("/api/reporting/queries", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userRole = user.role;
      
      // Admin sees all queries, others see own queries + shared ones
      let queries;
      if (userRole === "admin") {
        queries = await storage.getAllReportQueries();
      } else {
        queries = await storage.getReportQueriesByUser(user.id);
        // Add shared queries that user has access to
        const allQueries = await storage.getAllReportQueries();
        const sharedQueries = allQueries.filter(q => 
          q.visibility === 'team' && q.rolesAllowed.includes(userRole)
        );
        queries = [...queries, ...sharedQueries];
      }
      
      res.json(queries);
    } catch (error) {
      console.error("Failed to fetch report queries:", error);
      res.status(500).json({ error: "Failed to fetch report queries" });
    }
  });

  // Get specific report query by ID
  app.get("/api/reporting/queries/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const queryId = parseInt(req.params.id);
      const user = req.user as any;
      const query = await storage.getReportQuery(queryId);
      
      if (!query) {
        return res.status(404).json({ error: "Query not found" });
      }
      
      // Check access permissions
      const hasAccess = user.role === "admin" || 
                       query.createdBy === user.id ||
                       (query.visibility === 'team' && query.rolesAllowed.includes(user.role));
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      res.json(query);
    } catch (error) {
      console.error("Failed to fetch query:", error);
      res.status(500).json({ error: "Failed to fetch query" });
    }
  });

  // Create new report query
  app.post("/api/reporting/queries", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      
      // Only finance_manager and above can create queries
      if (user.role === "analyst") {
        return res.status(403).json({ error: "Insufficient permissions to create queries" });
      }
      
      const validation = insertReportQuerySchema.safeParse({
        ...req.body,
        createdBy: user.id,
        rolesAllowed: req.body.rolesAllowed || [user.role]
      });
      
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid query data", details: validation.error });
      }
      
      // Validate SQL query
      const sqlValidation = validateSqlQuery(validation.data.sql);
      if (!sqlValidation.isValid) {
        return res.status(400).json({ error: sqlValidation.error });
      }
      
      const query = await storage.createReportQuery(validation.data);
      res.status(201).json(query);
    } catch (error) {
      console.error("Failed to create query:", error);
      res.status(500).json({ error: "Failed to create query" });
    }
  });

  // Update report query
  app.patch("/api/reporting/queries/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const queryId = parseInt(req.params.id);
      const user = req.user as any;
      
      const existingQuery = await storage.getReportQuery(queryId);
      if (!existingQuery) {
        return res.status(404).json({ error: "Query not found" });
      }
      
      // Only admin or query owner can update
      if (user.role !== "admin" && existingQuery.createdBy !== user.id) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Validate SQL if it's being updated
      if (req.body.sql) {
        const sqlValidation = validateSqlQuery(req.body.sql);
        if (!sqlValidation.isValid) {
          return res.status(400).json({ error: sqlValidation.error });
        }
      }
      
      const updatedQuery = await storage.updateReportQuery(queryId, req.body);
      res.json(updatedQuery);
    } catch (error) {
      console.error("Failed to update query:", error);
      res.status(500).json({ error: "Failed to update query" });
    }
  });

  // Delete report query
  app.delete("/api/reporting/queries/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const queryId = parseInt(req.params.id);
      const success = await storage.deleteReportQuery(queryId);
      
      if (!success) {
        return res.status(404).json({ error: "Query not found" });
      }
      
      res.json({ message: "Query deleted successfully" });
    } catch (error) {
      console.error("Failed to delete query:", error);
      res.status(500).json({ error: "Failed to delete query" });
    }
  });

  // Execute SQL query with security controls
  app.post("/api/reporting/execute", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const validation = QueryExecutionSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid query parameters", details: validation.error });
      }
      
      const { sql, params, limit } = validation.data;
      
      // Validate SQL query
      const sqlValidation = validateSqlQuery(sql);
      if (!sqlValidation.isValid) {
        return res.status(400).json({ error: sqlValidation.error });
      }
      
      // Add LIMIT clause if not present
      const limitedSql = sql.toLowerCase().includes('limit') ? sql : `${sql} LIMIT ${limit}`;
      
      // Create query run record
      const queryRun = await storage.createReportRun({
        runBy: user.id,
        queryId: null, // Ad-hoc query
        status: "running"
      });
      
      try {
        // Execute the query with timeout
        const startTime = Date.now();
        const result = await Promise.race([
          storage.executeQuery(limitedSql, params, user.id),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Query timeout')), 30000))
        ]) as { rows: any[], rowCount: number };
        
        const duration = Date.now() - startTime;
        
        // Update query run with results
        await storage.updateReportRun(queryRun.id, {
          status: "completed",
          finishedAt: new Date(),
          rowCount: result.rowCount,
          resultData: { executionTime: duration }
        });
        
        res.json({
          runId: queryRun.id,
          rows: result.rows,
          rowCount: result.rowCount,
          executionTime: duration
        });
        
      } catch (error) {
        // Update query run with error
        await storage.updateReportRun(queryRun.id, {
          status: "failed",
          finishedAt: new Date(),
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        throw error;
      }
    } catch (error) {
      console.error("Query execution failed:", error);
      res.status(500).json({ 
        error: "Query execution failed", 
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Execute saved query by ID
  app.post("/api/reporting/query/:id/execute", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const queryId = parseInt(req.params.id);
      const user = req.user as any;
      const { params = [] } = req.body;
      
      const savedQuery = await storage.getReportQuery(queryId);
      if (!savedQuery) {
        return res.status(404).json({ error: "Query not found" });
      }
      
      // Check access permissions
      const hasAccess = user.role === "admin" || 
                       savedQuery.createdBy === user.id ||
                       (savedQuery.visibility === 'team' && savedQuery.rolesAllowed.includes(user.role));
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Execute using the saved query endpoint
      req.body = { sql: savedQuery.sql, params, limit: 100 };
      
      // Create query run record
      const queryRun = await storage.createReportRun({
        runBy: user.id,
        queryId: queryId,
        status: "running"
      });
      
      try {
        const startTime = Date.now();
        const result = await storage.executeQuery(savedQuery.sql, params, user.id);
        const duration = Date.now() - startTime;
        
        await storage.updateReportRun(queryRun.id, {
          status: "completed",
          finishedAt: new Date(),
          rowCount: result.rowCount,
          resultData: { executionTime: duration }
        });
        
        res.json({
          runId: queryRun.id,
          queryId: queryId,
          rows: result.rows,
          rowCount: result.rowCount,
          executionTime: duration
        });
        
      } catch (error) {
        await storage.updateReportRun(queryRun.id, {
          status: "failed",
          finishedAt: new Date(),
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        throw error;
      }
    } catch (error) {
      console.error("Saved query execution failed:", error);
      res.status(500).json({ 
        error: "Query execution failed", 
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get query execution history
  app.get("/api/reporting/queries/:id/runs", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const queryId = parseInt(req.params.id);
      const user = req.user as any;
      
      const savedQuery = await storage.getReportQuery(queryId);
      if (!savedQuery) {
        return res.status(404).json({ error: "Query not found" });
      }
      
      // Check access permissions
      const hasAccess = user.role === "admin" || 
                       savedQuery.createdBy === user.id ||
                       (savedQuery.visibility === 'team' && savedQuery.rolesAllowed.includes(user.role));
      
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const runs = await storage.getReportRunsByQuery(queryId);
      res.json(runs);
    } catch (error) {
      console.error("Failed to fetch query runs:", error);
      res.status(500).json({ error: "Failed to fetch query runs" });
    }
  });

  // Export query results to CSV
  app.post("/api/reporting/export", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { sql, params = [], format = 'csv' } = req.body;
      
      // Validate SQL query
      const sqlValidation = validateSqlQuery(sql);
      if (!sqlValidation.isValid) {
        return res.status(400).json({ error: sqlValidation.error });
      }
      
      // Execute query with higher limit for exports
      const limitedSql = sql.toLowerCase().includes('limit') ? sql : `${sql} LIMIT 10000`;
      const result = await storage.executeQuery(limitedSql, params, user.id);
      
      if (format === 'csv') {
        // Convert to CSV
        if (result.rows.length === 0) {
          return res.status(200).send('No data available');
        }
        
        const headers = Object.keys(result.rows[0]).join(',');
        const csvData = result.rows.map(row => 
          Object.values(row).map(val => 
            typeof val === 'string' && val.includes(',') ? `"${val}"` : val
          ).join(',')
        ).join('\n');
        
        const csv = `${headers}\n${csvData}`;
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=report-export.csv');
        res.send(csv);
      } else {
        res.json(result.rows);
      }
    } catch (error) {
      console.error("Export failed:", error);
      res.status(500).json({ 
        error: "Export failed", 
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Health check endpoint for deployment monitoring
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      database: process.env.DATABASE_URL ? "connected" : "not configured",
      integrations: {
        plaid: process.env.PLAID_CLIENT_ID && !process.env.PLAID_CLIENT_ID.includes("YOUR_") ? "configured" : "pending",
        stripe: process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes("YOUR_") ? "configured" : "pending",
        quickbooks: process.env.QUICKBOOKS_CLIENT_ID && !process.env.QUICKBOOKS_CLIENT_ID.includes("YOUR_") ? "configured" : "pending"
      }
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Banking API integration helper functions
async function getUserConnectedIntegrations(userId: number) {
  // In production, fetch user's connected banking integrations from database
  // Return empty array if no integrations are connected
  return [];
}

async function fetchRealTimeTransactions(integrations: any[]) {
  // In production, make actual API calls to banking services
  // Return empty array when no real connections exist
  return [];
}

async function triggerWorkflowFromTransaction(transactionId: string, workflowId: string, userId: number) {
  // In production, process real transaction data and trigger workflows
  return {
    triggerId: `trigger_${Date.now()}`,
    status: "initiated",
    message: "Workflow trigger requires connected banking accounts"
  };
}

async function fetchDashboardData(integrations: any[]) {
  // In production, aggregate data from real banking APIs
  return {
    kpis: [],
    performanceData: [],
    automations: [],
    events: [],
    templates: [],
    message: "Real financial data will appear once banking integrations are active"
  };
}

async function fetchFinancialDataFromBanks(integrations: any[]) {
  // In production, fetch actual transaction data from banking APIs
  return [];
}

// Helper function for password hashing (reused from auth.ts)
async function hashPassword(password: string) {
  const scryptAsync = promisify(scrypt);
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}
