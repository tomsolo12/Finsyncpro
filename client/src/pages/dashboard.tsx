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

// Define types for the dashboard data
interface DashboardData {
  kpis: Array<{
    id: string;
    title: string;
    value: string;
    change?: string;
    trendValue: number;
  }>;
  performanceData: Array<{
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
  }>;
  automations: Array<{
    id: string;
    name: string;
    nextRun: string;
    status: 'active' | 'in_progress' | 'scheduled' | 'paused';
    progress: number;
  }>;
  events: Array<{
    id: string;
    name: string;
    type: string;
    user: string;
    status: 'completed' | 'in_progress' | 'failed' | 'pending';
    timestamp: string;
    icon: string;
  }>;
  templates: Array<{
    id: string;
    name: string;
    description: string;
    usedBy: number;
    iconPath: string;
    users: Array<{
      image: string;
    }>;
  }>;
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();

  // Fetch dashboard data from API
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['/api/dashboard'],
    retry: 1,
    staleTime: 60000, // 1 minute
  });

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

  // Define icons map for KPI cards
  const kpiIcons = {
    "Monthly Revenue": DollarSign,
    "Operational Expenses": Wallet,
    "Net Profit": TrendingUp,
    "Cash Flow": LineChart
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" />
          <p className="mt-4 text-secondary">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-error bg-opacity-10 text-error p-4 rounded-full inline-flex">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold mt-4">Failed to load dashboard</h2>
          <p className="mt-2 text-secondary">{(error as Error).message}</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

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
              {dashboardData?.kpis.map((kpi) => {
                // Use icon mapping or fallback to TrendingUp
                const Icon = kpiIcons[kpi.title as keyof typeof kpiIcons] || TrendingUp;
                return (
                  <KpiCard
                    key={kpi.id}
                    title={kpi.title}
                    value={kpi.value}
                    change={kpi.change}
                    trendValue={kpi.trendValue}
                    icon={Icon}
                  />
                );
              })}
            </div>

            {/* Chart and Automation Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {dashboardData?.performanceData && (
                <PerformanceChart data={dashboardData.performanceData} />
              )}
              {dashboardData?.automations && (
                <AutomationStatus 
                  automations={dashboardData.automations} 
                  onViewAll={handleViewAllAutomations} 
                />
              )}
            </div>

            {/* Recent Events and Templates */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {dashboardData?.events && (
                <RecentEvents events={dashboardData.events} />
              )}
              {dashboardData?.templates && (
                <AutomationTemplates 
                  templates={dashboardData.templates}
                  onTemplateSelect={handleTemplateSelect}
                  onExploreGallery={handleExploreGallery}
                />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
