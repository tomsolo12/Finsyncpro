import { useState } from "react";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Calendar, Clock, CheckCircle, AlertCircle, PauseCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function Workflows() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [, navigate] = useLocation();
  
  // Workflow data - in a real app this would come from an API
  const workflows = [
    {
      id: "1",
      name: "Monthly Financial Close",
      status: "active",
      progress: 70,
      nextRun: "June 30, 2023",
      lastRun: "May 31, 2023",
      createdBy: "Sarah Johnson",
      description: "End-to-end month close process including account reconciliations, journal entries, and financial statement generation.",
    },
    {
      id: "2",
      name: "Expense Approval Workflow",
      status: "in_progress",
      progress: 45,
      nextRun: "On demand",
      lastRun: "Today, 9:15 AM",
      createdBy: "Mark Wilson",
      description: "Multi-step approval workflow for expenses over $500 with role-based routing and notifications.",
    },
    {
      id: "3",
      name: "Budget Variance Analysis",
      status: "scheduled",
      progress: 0,
      nextRun: "Friday, June 16, 2023",
      lastRun: "Friday, June 9, 2023",
      createdBy: "Thomas Baker",
      description: "Weekly automated comparison of actual expenses to budgeted amounts with variance calculations and anomaly detection.",
    },
    {
      id: "4",
      name: "Accounts Receivable Aging",
      status: "paused",
      progress: 0,
      nextRun: "Paused",
      lastRun: "May 25, 2023",
      createdBy: "Emily Chen",
      description: "Daily analysis of outstanding receivables with automated follow-up email sequences for past due accounts.",
    },
    {
      id: "5",
      name: "Bank Statement Reconciliation",
      status: "failed",
      progress: 30,
      nextRun: "June 15, 2023",
      lastRun: "June 8, 2023 (Failed)",
      createdBy: "Michael Rodriguez",
      description: "Weekly reconciliation of transactions between bank statements and accounting system with discrepancy alerts.",
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-5 w-5 text-success" />;
      case "in_progress":
        return <Clock className="h-5 w-5 text-accent" />;
      case "scheduled":
        return <Calendar className="h-5 w-5 text-secondary" />;
      case "paused":
        return <PauseCircle className="h-5 w-5 text-gray-400" />;
      case "failed":
        return <AlertCircle className="h-5 w-5 text-error" />;
      default:
        return <CheckCircle className="h-5 w-5 text-success" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-success/20 text-success">Active</Badge>;
      case "in_progress":
        return <Badge className="bg-accent/20 text-accent">In Progress</Badge>;
      case "scheduled":
        return <Badge className="bg-secondary/20 text-secondary">Scheduled</Badge>;
      case "paused":
        return <Badge className="bg-gray-200 text-gray-500">Paused</Badge>;
      case "failed":
        return <Badge className="bg-error/20 text-error">Failed</Badge>;
      default:
        return <Badge className="bg-gray-200 text-gray-500">Unknown</Badge>;
    }
  };

  const filteredWorkflows = activeTab === "all" 
    ? workflows 
    : workflows.filter(workflow => workflow.status === activeTab);

  return (
    <div className="min-h-screen flex">
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <div className={`md:static fixed inset-y-0 left-0 z-50 transition-transform duration-300 transform ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}>
        <Sidebar />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <h1 className="text-2xl font-semibold text-primary">Automation Workflows</h1>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button 
                  className="inline-flex items-center"
                  onClick={() => navigate('/workflow-builder')}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Workflow
                </Button>
              </div>
            </div>
            
            {/* Tabs for filtering */}
            <Tabs 
              defaultValue="all" 
              value={activeTab} 
              onValueChange={setActiveTab}
              className="mb-6"
            >
              <TabsList>
                <TabsTrigger value="all">All Workflows</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="in_progress">In Progress</TabsTrigger>
                <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
                <TabsTrigger value="paused">Paused</TabsTrigger>
                <TabsTrigger value="failed">Failed</TabsTrigger>
              </TabsList>
            </Tabs>
            
            {/* Workflows List */}
            <div className="grid grid-cols-1 gap-4">
              {filteredWorkflows.map(workflow => (
                <Card key={workflow.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                        <div className="flex items-center">
                          <div className="mr-3">
                            {getStatusIcon(workflow.status)}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-primary">{workflow.name}</h3>
                            <div className="flex items-center mt-1">
                              {getStatusBadge(workflow.status)}
                              <span className="text-sm text-gray-500 ml-3">
                                Next run: {workflow.nextRun}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0 flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => navigate(`/workflow-builder/${workflow.id}`)}
                          >
                            Edit
                          </Button>
                          <Button variant="outline" size="sm">Run Now</Button>
                          <Button variant="ghost" size="sm" className="text-error">Stop</Button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-500 mb-4">{workflow.description}</p>
                      
                      <div className="flex flex-col md:flex-row md:items-center text-sm text-gray-500">
                        <span className="md:mr-6">Created by: {workflow.createdBy}</span>
                        <span>Last run: {workflow.lastRun}</span>
                      </div>
                      
                      {(workflow.status === "active" || workflow.status === "in_progress" || workflow.status === "failed") && (
                        <div className="mt-4">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{workflow.progress}%</span>
                          </div>
                          <Progress value={workflow.progress} className="h-2" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
