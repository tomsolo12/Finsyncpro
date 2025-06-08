import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Download, RefreshCw, Calendar, Clock, Search, BarChart3, FileText, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import FinancialCharts from "@/components/analytics/financial-charts";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Reports() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeTab, setActiveTab] = useState("analytics");
  const { toast } = useToast();

  // Fetch financial data for analytics
  const { data: financialData = [], isLoading } = useQuery({
    queryKey: ['/api/financial-data'],
    queryFn: async () => {
      // For now, return sample data to demonstrate functionality
      // In production, this would fetch from the imported financial data
      return [
        { date: '2024-01-15', description: 'Client Payment', amount: '15000', category: 'Revenue' },
        { date: '2024-01-16', description: 'Office Rent', amount: '-2500', category: 'Operating Expenses' },
        { date: '2024-01-17', description: 'Software License', amount: '-299', category: 'Technology' },
        { date: '2024-01-18', description: 'Marketing Campaign', amount: '-1200', category: 'Marketing' },
        { date: '2024-02-01', description: 'Consulting Revenue', amount: '8500', category: 'Revenue' },
        { date: '2024-02-02', description: 'Utilities', amount: '-450', category: 'Operating Expenses' },
        { date: '2024-02-15', description: 'Equipment Purchase', amount: '-3200', category: 'Capital Expenses' },
        { date: '2024-03-01', description: 'Product Sales', amount: '22000', category: 'Revenue' },
        { date: '2024-03-05', description: 'Travel Expenses', amount: '-850', category: 'Travel' },
        { date: '2024-03-10', description: 'Professional Services', amount: '-1500', category: 'Professional Services' }
      ];
    }
  });

  const handleGenerateReport = (reportType: string) => {
    toast({
      title: "Report generation started",
      description: `Generating ${reportType} report with current financial data.`,
    });
  };

  const handleExportData = (format: string) => {
    toast({
      title: "Export started",
      description: `Exporting financial data in ${format} format.`,
    });
  };

  // Standard report templates
  const reports = [
    {
      id: "1",
      name: "Monthly Financial Statement",
      category: "Financial",
      format: "Excel, PDF",
      lastGenerated: "June 1, 2023",
      frequency: "Monthly",
      recipients: "Finance Team, Executive Board",
    },
    {
      id: "2",
      name: "Quarterly Profit & Loss",
      category: "Financial",
      format: "Excel, PDF",
      lastGenerated: "April 15, 2023",
      frequency: "Quarterly",
      recipients: "Finance Team, Executive Board, Investors",
    },
    {
      id: "3",
      name: "Annual Budget Report",
      category: "Budgeting",
      format: "Excel, PDF, PowerPoint",
      lastGenerated: "January 15, 2023",
      frequency: "Annual",
      recipients: "All Department Heads, Executive Board",
    },
    {
      id: "4",
      name: "Expense Breakdown by Department",
      category: "Expenses",
      format: "Excel, CSV",
      lastGenerated: "June 5, 2023",
      frequency: "Monthly",
      recipients: "Department Heads, Finance Team",
    },
    {
      id: "5",
      name: "Accounts Receivable Aging",
      category: "Accounts Receivable",
      format: "Excel, PDF",
      lastGenerated: "June 8, 2023",
      frequency: "Weekly",
      recipients: "AR Team, Finance Manager",
    },
    {
      id: "6",
      name: "Cash Flow Projection",
      category: "Treasury",
      format: "Excel, PDF",
      lastGenerated: "June 5, 2023",
      frequency: "Monthly",
      recipients: "CFO, Treasury Team",
    },
    {
      id: "7",
      name: "Compliance Audit Summary",
      category: "Compliance",
      format: "PDF",
      lastGenerated: "May 30, 2023",
      frequency: "Quarterly",
      recipients: "Legal Team, Executive Board, Audit Committee",
    },
  ];

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "Financial", label: "Financial" },
    { value: "Budgeting", label: "Budgeting" },
    { value: "Expenses", label: "Expenses" },
    { value: "Accounts Receivable", label: "Accounts Receivable" },
    { value: "Treasury", label: "Treasury" },
    { value: "Compliance", label: "Compliance" },
  ];

  const filteredReports = reports.filter(report => {
    const categoryMatch = selectedCategory === "all" || report.category === selectedCategory;
    const searchMatch = !searchQuery || 
      report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.category.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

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
              <h1 className="text-2xl font-semibold text-primary">Financial Reports & Analytics</h1>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button onClick={() => handleGenerateReport('Custom')} className="inline-flex items-center">
                  <Plus className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
                <Button variant="outline" onClick={() => handleExportData('Excel')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
              </div>
            </div>

            {/* Main Content with Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList>
                <TabsTrigger value="analytics" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Analytics Dashboard
                </TabsTrigger>
                <TabsTrigger value="reports" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Report Templates
                </TabsTrigger>
              </TabsList>

              <TabsContent value="analytics" className="space-y-6">
                {isLoading ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600">Loading financial data...</p>
                    </CardContent>
                  </Card>
                ) : (
                  <FinancialCharts financialData={financialData} />
                )}
              </TabsContent>

              <TabsContent value="reports" className="space-y-6">
            
            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Search reports..."
                      className="pl-10 pr-4 py-2 w-full"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
                  </div>
                  
                  <Select 
                    value={selectedCategory} 
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <div className="flex justify-end">
                    <Button variant="outline" className="inline-flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh All Reports
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Reports Table */}
            <Card>
              <CardHeader className="pb-0">
                <CardTitle>Available Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Report Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Format</TableHead>
                      <TableHead>Last Generated</TableHead>
                      <TableHead>Frequency</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReports.map(report => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.name}</TableCell>
                        <TableCell>{report.category}</TableCell>
                        <TableCell>{report.format}</TableCell>
                        <TableCell>{report.lastGenerated}</TableCell>
                        <TableCell>{report.frequency}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <span className="sr-only">Generate now</span>
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <span className="sr-only">Schedule</span>
                              <Calendar className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <span className="sr-only">Download</span>
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
