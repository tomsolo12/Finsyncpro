import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  DollarSign, 
  Wallet, 
  TrendingUp, 
  LineChart, 
  Plus, 
  Filter,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import KpiCard from "@/components/dashboard/kpi-card";
import PerformanceChart from "@/components/dashboard/performance-chart";
import AutomationStatus from "@/components/dashboard/automation-status";
import RecentEvents from "@/components/dashboard/recent-events";
import AutomationTemplates from "@/components/dashboard/automation-templates";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sample data - in a real app this would come from an API
  const performanceData = [
    { month: "Jan", revenue: 220000, expenses: 110000, profit: 110000 },
    { month: "Feb", revenue: 240000, expenses: 115000, profit: 125000 },
    { month: "Mar", revenue: 255000, expenses: 120000, profit: 135000 },
    { month: "Apr", revenue: 270000, expenses: 125000, profit: 145000 },
    { month: "May", revenue: 290000, expenses: 130000, profit: 160000 },
    { month: "Jun", revenue: 278420, expenses: 112680, profit: 165740 },
  ];

  const automations = [
    { 
      id: "1", 
      name: "Monthly Financial Close", 
      nextRun: "Next run: Jun 30, 2023", 
      status: "active" as const, 
      progress: 70 
    },
    { 
      id: "2", 
      name: "Expense Approval Workflow", 
      nextRun: "3 pending approvals", 
      status: "in_progress" as const, 
      progress: 45 
    },
    { 
      id: "3", 
      name: "Budget Variance Analysis", 
      nextRun: "Weekly on Friday", 
      status: "scheduled" as const, 
      progress: 20 
    },
  ];

  const events = [
    {
      id: "1",
      name: "Monthly Financial Report",
      type: "Report Generation",
      user: "Sarah Johnson",
      status: "completed" as const,
      timestamp: "Today, 10:30 AM",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    },
    {
      id: "2",
      name: "Expense Approval",
      type: "Workflow",
      user: "Mark Wilson",
      status: "in_progress" as const,
      timestamp: "Today, 9:15 AM",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      id: "3",
      name: "Audit Log Review",
      type: "Compliance",
      user: "James Peterson",
      status: "completed" as const,
      timestamp: "Yesterday, 4:45 PM",
      icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
    },
    {
      id: "4",
      name: "Excel Data Import",
      type: "Integration",
      user: "Sophia Chen",
      status: "failed" as const,
      timestamp: "Yesterday, 2:30 PM",
      icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
    },
    {
      id: "5",
      name: "Budget Review",
      type: "Financial Planning",
      user: "Thomas Baker",
      status: "pending" as const,
      timestamp: "Yesterday, 11:15 AM",
      icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
    },
  ];

  const templates = [
    {
      id: "1",
      name: "Monthly Financial Close",
      description: "Automates end-of-month accounting procedures and reconciliations.",
      usedBy: 145,
      iconPath: "M13 10V3L4 14h7v7l9-11h-7z",
      users: [
        { image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
        { image: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
        { image: "https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
      ],
    },
    {
      id: "2",
      name: "Expense Approval Workflow",
      description: "Multi-level approval process for expense claims with automated notifications.",
      usedBy: 98,
      iconPath: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z",
      users: [
        { image: "https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
        { image: "https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
      ],
    },
    {
      id: "3",
      name: "Budget Variance Analysis",
      description: "Compare actual vs budgeted figures with automated alerts for significant variances.",
      usedBy: 76,
      iconPath: "M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z",
      users: [
        { image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
        { image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
      ],
    },
  ];

  const handleTemplateSelect = (templateId: string) => {
    // In a real app, this would navigate to a template details page or start a workflow
    navigate(`/templates?id=${templateId}`);
  };

  const handleExploreGallery = () => {
    navigate("/templates");
  };

  const handleViewAllAutomations = () => {
    navigate("/workflows");
  };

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
              <h1 className="text-2xl font-semibold text-primary">Financial Dashboard</h1>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button className="inline-flex items-center">
                  <Plus className="h-4 w-4 mr-2" />
                  New Automation
                </Button>
                <Button variant="outline" className="inline-flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter View
                </Button>
              </div>
            </div>
            
            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <KpiCard
                title="Monthly Revenue"
                value="$278,420"
                change="vs last month"
                trendValue={8.4}
                icon={DollarSign}
              />
              <KpiCard
                title="Operational Expenses"
                value="$112,680"
                change="vs last month"
                trendValue={-2.1}
                icon={Wallet}
              />
              <KpiCard
                title="Net Profit"
                value="$165,740"
                change="vs last month"
                trendValue={12.3}
                icon={TrendingUp}
              />
              <KpiCard
                title="Cash Flow"
                value="$94,320"
                change="vs last month"
                trendValue={5.7}
                icon={LineChart}
              />
            </div>

            {/* Chart and Automation Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <PerformanceChart data={performanceData} />
              <AutomationStatus 
                automations={automations} 
                onViewAll={handleViewAllAutomations} 
              />
            </div>

            {/* Recent Events and Templates */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <RecentEvents events={events} />
              <AutomationTemplates 
                templates={templates}
                onTemplateSelect={handleTemplateSelect}
                onExploreGallery={handleExploreGallery}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
