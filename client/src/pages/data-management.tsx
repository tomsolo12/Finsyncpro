import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Upload, 
  Download, 
  Database, 
  FileText, 
  Filter, 
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Plus,
  RefreshCw
} from "lucide-react";
import DataImport from "@/components/data/data-import";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface DataRecord {
  id: string;
  type: string;
  source: string;
  recordCount: number;
  lastUpdated: string;
  status: 'active' | 'processing' | 'error';
  format: string;
}

export default function DataManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showImport, setShowImport] = useState(false);
  const { toast } = useToast();

  // Sample data - in production this would come from API
  const dataRecords: DataRecord[] = [
    {
      id: "1",
      type: "Transactions",
      source: "Bank Import",
      recordCount: 1250,
      lastUpdated: "2 hours ago",
      status: "active",
      format: "CSV"
    },
    {
      id: "2", 
      type: "Chart of Accounts",
      source: "Manual Entry",
      recordCount: 89,
      lastUpdated: "1 day ago",
      status: "active",
      format: "Excel"
    },
    {
      id: "3",
      type: "Budget Data",
      source: "Financial System",
      recordCount: 324,
      lastUpdated: "3 hours ago",
      status: "processing",
      format: "JSON"
    },
    {
      id: "4",
      type: "Vendor Invoices",
      source: "Email Import",
      recordCount: 67,
      lastUpdated: "5 minutes ago",
      status: "error",
      format: "PDF"
    }
  ];

  const handleImportComplete = (data: any[]) => {
    toast({
      title: "Data imported successfully",
      description: `Successfully imported ${data.length} records`,
    });
    setShowImport(false);
    // Refresh data list
  };

  const handleExport = (format: string) => {
    toast({
      title: "Export started",
      description: `Generating ${format} export file...`,
    });
    
    // Simulate export process
    setTimeout(() => {
      toast({
        title: "Export completed",
        description: `File ready for download`,
      });
    }, 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
      case "processing":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Processing</Badge>;
      case "error":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Error</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Unknown</Badge>;
    }
  };

  const filteredRecords = dataRecords.filter(record => {
    const matchesSearch = record.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.source.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || record.status === filterType;
    
    return matchesSearch && matchesFilter;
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
              <h1 className="text-2xl font-semibold text-primary">Data Management</h1>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button variant="outline" onClick={() => handleExport('CSV')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
                <Button onClick={() => setShowImport(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Import Data
                </Button>
              </div>
            </div>

            {showImport ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">Import Financial Data</h2>
                  <Button variant="outline" onClick={() => setShowImport(false)}>
                    Back to Overview
                  </Button>
                </div>
                <DataImport onImportComplete={handleImportComplete} />
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="sources">Data Sources</TabsTrigger>
                  <TabsTrigger value="quality">Data Quality</TabsTrigger>
                  <TabsTrigger value="backup">Backup & Recovery</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Records</CardTitle>
                        <Database className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">1,730</div>
                        <p className="text-xs text-muted-foreground">
                          +12% from last month
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Sources</CardTitle>
                        <RefreshCw className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">8</div>
                        <p className="text-xs text-muted-foreground">
                          2 automated, 6 manual
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Data Quality</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">98.5%</div>
                        <p className="text-xs text-muted-foreground">
                          Excellent quality score
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Last Backup</CardTitle>
                        <Download className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">2h ago</div>
                        <p className="text-xs text-muted-foreground">
                          Automatic backup
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>Data Records</CardTitle>
                        <div className="flex items-center space-x-2">
                          <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                              placeholder="Search records..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="pl-8 w-64"
                            />
                          </div>
                          <Select value={filterType} onValueChange={setFilterType}>
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Status</SelectItem>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="error">Error</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Data Type</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead>Records</TableHead>
                            <TableHead>Format</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Last Updated</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredRecords.map((record) => (
                            <TableRow key={record.id}>
                              <TableCell className="font-medium">{record.type}</TableCell>
                              <TableCell>{record.source}</TableCell>
                              <TableCell>{record.recordCount.toLocaleString()}</TableCell>
                              <TableCell>
                                <Badge variant="outline">{record.format}</Badge>
                              </TableCell>
                              <TableCell>{getStatusBadge(record.status)}</TableCell>
                              <TableCell>{record.lastUpdated}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end space-x-2">
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm">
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

                <TabsContent value="sources" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Data Sources Configuration</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h3 className="font-semibold">Bank API Connection</h3>
                                <Badge className="bg-green-100 text-green-800">Connected</Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-3">
                                Automatic transaction import from primary business account
                              </p>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline">Configure</Button>
                                <Button size="sm" variant="outline">Test</Button>
                              </div>
                            </CardContent>
                          </Card>
                          
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h3 className="font-semibold">Accounting Software</h3>
                                <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-3">
                                Integration with QuickBooks for chart of accounts
                              </p>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline">Setup</Button>
                                <Button size="sm" variant="outline">Help</Button>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="quality" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Data Quality Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center p-4 border rounded-lg">
                            <div className="text-2xl font-bold text-green-600">98.5%</div>
                            <div className="text-sm text-gray-600">Completeness</div>
                          </div>
                          <div className="text-center p-4 border rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">97.2%</div>
                            <div className="text-sm text-gray-600">Accuracy</div>
                          </div>
                          <div className="text-center p-4 border rounded-lg">
                            <div className="text-2xl font-bold text-orange-600">94.8%</div>
                            <div className="text-sm text-gray-600">Consistency</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="backup" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Backup & Recovery</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <h3 className="font-semibold">Automatic Daily Backup</h3>
                            <p className="text-sm text-gray-600">Last backup: 2 hours ago</p>
                          </div>
                          <Button variant="outline">
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <h3 className="font-semibold">Manual Backup</h3>
                            <p className="text-sm text-gray-600">Create on-demand backup</p>
                          </div>
                          <Button>
                            <Database className="h-4 w-4 mr-2" />
                            Create Backup
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}