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
      // Sample data to demonstrate functionality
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
      recipients: "Executive Team, Finance Department",
    },
    {
      id: "2",
      name: "Budget vs Actual Analysis",
      category: "Budgeting",
      format: "Excel, PDF",
      lastGenerated: "June 2, 2023",
      frequency: "Monthly",
      recipients: "Budget Committee, Department Heads",
    },
    {
      id: "3",
      name: "Expense Breakdown by Department",
      category: "Expenses",
      format: "Excel, PDF",
      lastGenerated: "June 3, 2023",
      frequency: "Weekly",
      recipients: "Department Heads, Finance Team",
    },
    {
      id: "4",
      name: "Cash Flow Analysis",
      category: "Financial",
      format: "Excel, PDF",
      lastGenerated: "June 4, 2023",
      frequency: "Weekly",
      recipients: "CFO, Treasury Team",
    },
    {
      id: "5",
      name: "Accounts Receivable Aging",
      category: "Accounts Receivable",
      format: "Excel, PDF",
      lastGenerated: "June 8, 2023",
      frequency: "Weekly",
      recipients: "AR Team, Finance Manager",
    }
  ];

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "Financial", label: "Financial" },
    { value: "Budgeting", label: "Budgeting" },
    { value: "Expenses", label: "Expenses" },
    { value: "Accounts Receivable", label: "Accounts Receivable" },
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
                <Card>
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
                          {categories.map((category) => (
                            <SelectItem key={category.value} value={category.value}>
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Button 
                        variant="outline" 
                        className="flex items-center"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Report Templates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Report Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Format</TableHead>
                          <TableHead>Frequency</TableHead>
                          <TableHead>Last Generated</TableHead>
                          <TableHead>Recipients</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredReports.map((report) => (
                          <TableRow key={report.id}>
                            <TableCell className="font-medium">{report.name}</TableCell>
                            <TableCell>{report.category}</TableCell>
                            <TableCell>{report.format}</TableCell>
                            <TableCell>{report.frequency}</TableCell>
                            <TableCell>{report.lastGenerated}</TableCell>
                            <TableCell className="max-w-xs">
                              <span className="text-sm text-gray-500 truncate block">
                                {report.recipients}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <Button variant="outline" size="sm">
                                  <Calendar className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="sm">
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