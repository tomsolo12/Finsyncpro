import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  FileSpreadsheet,
  GitGraph,
  BarChart3,
  History,
  Settings,
  LogOut,
  FileX,
  Table,
  PieChart,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function Sidebar() {
  const [location] = useLocation();
  const { logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <aside className="w-64 bg-white shadow-lg hidden md:block min-h-screen">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center">
          <div className="w-8 h-8 mr-2 rounded-md bg-primary text-white flex items-center justify-center font-semibold">
            FS
          </div>
          <h1 className="text-xl font-semibold text-primary">
            Fin<span className="font-normal">Sync</span>
          </h1>
        </div>
      </div>
      <nav className="p-4">
        <ul>
          <li className="mb-1">
            <Link href="/" className={`sidebar-item ${isActive("/") ? "active" : ""}`}>
              <LayoutDashboard className="sidebar-icon" />
              Dashboard
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/templates" className={`sidebar-item ${isActive("/templates") ? "active" : ""}`}>
              <FileSpreadsheet className="sidebar-icon" />
              Templates
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/workflows" className={`sidebar-item ${isActive("/workflows") ? "active" : ""}`}>
              <GitGraph className="sidebar-icon" />
              Workflows
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/data-management" className={`sidebar-item ${isActive("/data-management") ? "active" : ""}`}>
              <Database className="sidebar-icon" />
              Data Management
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/reports" className={`sidebar-item ${isActive("/reports") ? "active" : ""}`}>
              <BarChart3 className="sidebar-icon" />
              Reports
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/integrations" className={`sidebar-item ${isActive("/integrations") ? "active" : ""}`}>
              <FileX className="sidebar-icon" />
              Integrations
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/audit-trail" className={`sidebar-item ${isActive("/audit-trail") ? "active" : ""}`}>
              <History className="sidebar-icon" />
              Audit Trail
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/settings" className={`sidebar-item ${isActive("/settings") ? "active" : ""}`}>
              <Settings className="sidebar-icon" />
              Settings
            </Link>
          </li>
        </ul>

        <div className="mt-10 border-t pt-4 text-sm text-gray-500">
          <h3 className="font-medium mb-2 text-secondary">INTEGRATIONS</h3>
          <div className="flex items-center mb-3 p-2 rounded-md hover:bg-gray-100 cursor-pointer">
            <div className="w-6 h-6 mr-2 flex items-center justify-center text-[#217346]">
              <Table size={18} />
            </div>
            <span>Excel</span>
          </div>
          <div className="flex items-center mb-3 p-2 rounded-md hover:bg-gray-100 cursor-pointer">
            <div className="w-6 h-6 mr-2 flex items-center justify-center text-[#F2C811]">
              <PieChart size={18} />
            </div>
            <span>Power BI</span>
          </div>
          <div className="flex items-center p-2 rounded-md hover:bg-gray-100 cursor-pointer">
            <div className="w-6 h-6 mr-2 flex items-center justify-center text-[#0078D4]">
              <FileX size={18} />
            </div>
            <span>SharePoint</span>
          </div>
        </div>
      </nav>

      <div className="absolute bottom-0 w-64 p-4 border-t border-gray-100">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              className="w-full flex items-center justify-center text-secondary"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Sign out of your account</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </aside>
  );
}
