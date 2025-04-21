import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Filter, 
  Calendar, 
  User, 
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function AuditTrail() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAction, setSelectedAction] = useState("all");
  const [selectedUser, setSelectedUser] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  const itemsPerPage = 10;
  
  // Audit log data - in a real app this would come from an API
  const auditLogs = [
    {
      id: "1",
      action: "Login",
      user: "Sarah Johnson",
      userRole: "Admin",
      timestamp: "Today, 10:30 AM",
      details: "Successfully logged in from 192.168.1.105",
      status: "success",
    },
    {
      id: "2",
      action: "Report Access",
      user: "Mark Wilson",
      userRole: "Finance Manager",
      timestamp: "Today, 9:45 AM",
      details: "Accessed Monthly Financial Report for May 2023",
      status: "success",
    },
    {
      id: "3",
      action: "Workflow Creation",
      user: "James Peterson",
      userRole: "Finance Manager",
      timestamp: "Today, 9:15 AM",
      details: "Created new workflow 'Q2 Budget Review'",
      status: "success",
    },
    {
      id: "4",
      action: "Template Modification",
      user: "Sophia Chen",
      userRole: "Analyst",
      timestamp: "Yesterday, 4:20 PM",
      details: "Modified template 'Expense Approval Workflow'",
      status: "success",
    },
    {
      id: "5",
      action: "User Permissions",
      user: "Sarah Johnson",
      userRole: "Admin",
      timestamp: "Yesterday, 3:05 PM",
      details: "Updated permissions for user 'Thomas Baker'",
      status: "success",
    },
    {
      id: "6",
      action: "Export Data",
      user: "Thomas Baker",
      userRole: "Analyst",
      timestamp: "Yesterday, 2:30 PM",
      details: "Exported Accounts Receivable data to Excel",
      status: "success",
    },
    {
      id: "7",
      action: "Login Attempt",
      user: "Michael Rodriguez",
      userRole: "Finance Manager",
      timestamp: "Yesterday, 11:45 AM",
      details: "Failed login attempt from 203.0.113.42",
      status: "failed",
    },
    {
      id: "8",
      action: "System Integration",
      user: "System",
      userRole: "System",
      timestamp: "June 10, 2023, 8:30 AM",
      details: "Automatic sync with Excel completed with 2 errors",
      status: "warning",
    },
    {
      id: "9",
      action: "Report Generation",
      user: "Emily Wilson",
      userRole: "Finance Manager",
      timestamp: "June 9, 2023, 4:15 PM",
      details: "Generated Quarterly P&L Report",
      status: "success",
    },
    {
      id: "10",
      action: "Workflow Execution",
      user: "System",
      userRole: "System",
      timestamp: "June 9, 2023, 12:00 AM",
      details: "Monthly Financial Close workflow executed automatically",
      status: "success",
    },
    {
      id: "11",
      action: "User Creation",
      user: "Sarah Johnson",
      userRole: "Admin",
      timestamp: "June 8, 2023, 2:45 PM",
      details: "Created new user 'Alex Thompson' with Analyst role",
      status: "success",
    },
    {
      id: "12",
      action: "Settings Change",
      user: "Sarah Johnson",
      userRole: "Admin",
      timestamp: "June 7, 2023, 10:30 AM",
      details: "Updated system notification settings",
      status: "success",
    },
    {
      id: "13",
      action: "Data Backup",
      user: "System",
      userRole: "System",
      timestamp: "June 7, 2023, 2:00 AM",
      details: "Automated daily backup completed successfully",
      status: "success",
    },
    {
      id: "14",
      action: "Login",
      user: "David Kim",
      userRole: "Analyst",
      timestamp: "June 6, 2023, 9:15 AM",
      details: "Successfully logged in from 192.168.1.110",
      status: "success",
    },
    {
      id: "15",
      action: "Report Access",
      user: "David Kim",
      userRole: "Analyst",
      timestamp: "June 6, 2023, 9:20 AM",
      details: "Accessed sensitive financial data",
      status: "warning",
    },
  ];

  const actions = [
    { value: "all", label: "All Actions" },
    { value: "Login", label: "Login" },
    { value: "Report Access", label: "Report Access" },
    { value: "Workflow Creation", label: "Workflow Creation" },
    { value: "Template Modification", label: "Template Modification" },
    { value: "User Permissions", label: "User Permissions" },
    { value: "Export Data", label: "Export Data" },
    { value: "System Integration", label: "System Integration" },
    { value: "Report Generation", label: "Report Generation" },
    { value: "Workflow Execution", label: "Workflow Execution" },
    { value: "User Creation", label: "User Creation" },
    { value: "Settings Change", label: "Settings Change" },
    { value: "Data Backup", label: "Data Backup" },
  ];

  const users = [
    { value: "all", label: "All Users" },
    { value: "Sarah Johnson", label: "Sarah Johnson (Admin)" },
    { value: "Mark Wilson", label: "Mark Wilson (Finance Manager)" },
    { value: "James Peterson", label: "James Peterson (Finance Manager)" },
    { value: "Sophia Chen", label: "Sophia Chen (Analyst)" },
    { value: "Thomas Baker", label: "Thomas Baker (Analyst)" },
    { value: "Michael Rodriguez", label: "Michael Rodriguez (Finance Manager)" },
    { value: "Emily Wilson", label: "Emily Wilson (Finance Manager)" },
    { value: "David Kim", label: "David Kim (Analyst)" },
    { value: "System", label: "System" },
  ];

  const filteredLogs = auditLogs.filter(log => {
    const actionMatch = selectedAction === "all" || log.action === selectedAction;
    const userMatch = selectedUser === "all" || log.user === selectedUser;
    const searchMatch = !searchQuery || 
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase());
    return actionMatch && userMatch && searchMatch;
  });

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const currentLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return <Badge className="bg-success/20 text-success">Success</Badge>;
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      case "failed":
        return <Badge className="bg-error/20 text-error">Failed</Badge>;
      default:
        return <Badge className="bg-gray-200 text-gray-500">Unknown</Badge>;
    }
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
              <h1 className="text-2xl font-semibold text-primary">Audit Trail</h1>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button variant="outline" className="inline-flex items-center">
                  <Download className="h-4 w-4 mr-2" />
                  Export Logs
                </Button>
                <Button variant="outline" className="inline-flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Advanced Filters
                </Button>
              </div>
            </div>
            
            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Search in audit logs..."
                      className="pl-10 pr-4 py-2 w-full"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
                  </div>
                  
                  <Select 
                    value={selectedAction} 
                    onValueChange={setSelectedAction}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by action" />
                    </SelectTrigger>
                    <SelectContent>
                      {actions.map(action => (
                        <SelectItem key={action.value} value={action.value}>
                          {action.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select 
                    value={selectedUser} 
                    onValueChange={setSelectedUser}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map(user => (
                        <SelectItem key={user.value} value={user.value}>
                          {user.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
            
            {/* Audit Logs Table */}
            <Card>
              <CardHeader className="pb-0">
                <CardTitle>System Activity Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[150px]">Timestamp</TableHead>
                      <TableHead className="w-[150px]">Action</TableHead>
                      <TableHead className="w-[180px]">User</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead className="w-[100px]">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentLogs.map(log => (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm">{log.timestamp}</TableCell>
                        <TableCell className="font-medium">{log.action}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2 text-gray-400" />
                            <div>
                              <div className="text-sm font-medium">{log.user}</div>
                              <div className="text-xs text-gray-500">{log.userRole}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{log.details}</TableCell>
                        <TableCell>{getStatusBadge(log.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-4 flex justify-center">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: Math.min(5, totalPages) }).map((_, index) => {
                          // Show pages around current page
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = index + 1;
                          } else if (currentPage <= 3) {
                            pageNum = index + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + index;
                          } else {
                            pageNum = currentPage - 2 + index;
                          }
                          
                          return (
                            <PaginationItem key={pageNum}>
                              <PaginationLink
                                onClick={() => setCurrentPage(pageNum)}
                                isActive={currentPage === pageNum}
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        })}
                        
                        <PaginationItem>
                          <PaginationNext
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
