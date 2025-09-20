import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Download, RefreshCw, BarChart3, FileText, Code, Database, Filter, Bookmark } from "lucide-react";
import FinancialCharts from "@/components/analytics/financial-charts";
import SqlEditor from "@/components/reports/sql-editor";
import QueryFilterBuilder from "@/components/reports/query-filter-builder";
import QueryResultsGrid from "@/components/reports/query-results-grid";
import SavedQueriesManager from "@/components/reports/saved-queries-manager";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { ReportQuery, QueryFilter } from "@shared/schema";

interface QueryExecutionResult {
  runId: number;
  rows: any[];
  rowCount: number;
  executionTime: number;
  queryId?: number;
}

export default function Reports() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("query-builder");
  const [currentQuery, setCurrentQuery] = useState('');
  const [currentParams, setCurrentParams] = useState<any[]>([]);
  const [queryFilters, setQueryFilters] = useState<QueryFilter[]>([]);
  const [filtersWhereClause, setFiltersWhereClause] = useState<string>('');
  const [filtersParams, setFiltersParams] = useState<any[]>([]);
  const [queryResults, setQueryResults] = useState<QueryExecutionResult | null>(null);
  const [isQueryExecuting, setIsQueryExecuting] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState<ReportQuery | null>(null);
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

  // Get current user info
  const { data: currentUser } = useQuery({
    queryKey: ['/api/user'],
    queryFn: () => fetch('/api/user').then(res => res.json())
  });

  const handleQueryResult = (result: QueryExecutionResult) => {
    setQueryResults(result);
    setActiveTab('results'); // Switch to results tab after execution
  };

  const handleQuerySelect = (query: ReportQuery) => {
    setSelectedQuery(query);
    setCurrentQuery(query.sql);
    setCurrentParams(query.paramsSchemaJson || []);
    setActiveTab('query-builder');
  };

  const handleQueryExecute = (query: ReportQuery) => {
    setSelectedQuery(query);
    setCurrentQuery(query.sql);
    setCurrentParams(query.paramsSchemaJson || []);
    setActiveTab('query-builder');
    // Auto-execute after a brief delay to allow tab switch
    setTimeout(() => {
      // The SqlEditor component will handle execution
    }, 100);
  };

  const handleFiltersChange = (filters: QueryFilter[], whereClause: string, params: any[]) => {
    setQueryFilters(filters);
    setFiltersWhereClause(whereClause);
    setFiltersParams(params);
    // Store filter information for safe integration with queries
    if (whereClause) {
      toast({
        title: "Filters updated",
        description: `Applied ${filters.length} filter${filters.length !== 1 ? 's' : ''} to your query.`,
      });
    }
  };

  const handleExportResults = (format: 'csv' | 'excel' | 'json') => {
    if (!queryResults) {
      toast({
        title: "No data to export",
        description: "Execute a query first to generate data for export.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Export started",
      description: `Exporting ${queryResults.rowCount} rows in ${format.toUpperCase()} format.`,
    });
  };

  const refreshResults = () => {
    if (currentQuery) {
      // Re-execute current query
      toast({
        title: "Refreshing data",
        description: "Re-executing query to fetch latest data.",
      });
    }
  };

  // Available database fields for filtering
  const availableFields = [
    { name: 'created_at', label: 'Created Date', type: 'date' as const, table: 'workflows' },
    { name: 'updated_at', label: 'Updated Date', type: 'date' as const, table: 'workflows' },
    { name: 'name', label: 'Workflow Name', type: 'string' as const, table: 'workflows' },
    { name: 'status', label: 'Status', type: 'string' as const, table: 'workflows' },
    { name: 'progress', label: 'Progress', type: 'number' as const, table: 'workflows' },
    { name: 'username', label: 'Username', type: 'string' as const, table: 'users' },
    { name: 'role', label: 'User Role', type: 'string' as const, table: 'users' },
    { name: 'active', label: 'Active', type: 'boolean' as const, table: 'users' },
    { name: 'timestamp', label: 'Log Timestamp', type: 'date' as const, table: 'audit_logs' },
    { name: 'action', label: 'Action Type', type: 'string' as const, table: 'audit_logs' },
    { name: 'entity_type', label: 'Entity Type', type: 'string' as const, table: 'audit_logs' }
  ];

  return (
    <div className="min-h-screen flex" data-testid="reports-page">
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
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-primary">Reporting Hub</h1>
                <p className="text-gray-600 mt-1">Advanced SQL querying, visual filters, and interactive analytics</p>
              </div>
              <div className="mt-3 md:mt-0 flex items-center space-x-2">
                {queryResults && (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    {queryResults.rowCount.toLocaleString()} rows • {queryResults.executionTime}ms
                  </Badge>
                )}
                <Button 
                  variant="outline" 
                  onClick={() => handleExportResults('csv')}
                  disabled={!queryResults}
                  data-testid="button-export-results"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Results
                </Button>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
                <TabsTrigger value="query-builder" className="flex items-center gap-2" data-testid="tab-query-builder">
                  <Code className="h-4 w-4" />
                  <span className="hidden sm:inline">SQL Editor</span>
                </TabsTrigger>
                <TabsTrigger value="visual-filters" className="flex items-center gap-2" data-testid="tab-visual-filters">
                  <Filter className="h-4 w-4" />
                  <span className="hidden sm:inline">Filters</span>
                </TabsTrigger>
                <TabsTrigger value="results" className="flex items-center gap-2" data-testid="tab-results">
                  <Database className="h-4 w-4" />
                  <span className="hidden sm:inline">Results</span>
                </TabsTrigger>
                <TabsTrigger value="saved-queries" className="flex items-center gap-2" data-testid="tab-saved-queries">
                  <Bookmark className="h-4 w-4" />
                  <span className="hidden sm:inline">Saved</span>
                </TabsTrigger>
                <TabsTrigger value="analytics" className="flex items-center gap-2" data-testid="tab-analytics">
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">Analytics</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="query-builder" className="space-y-6">
                <SqlEditor
                  initialQuery={currentQuery}
                  initialParams={currentParams}
                  queryId={selectedQuery?.id}
                  onQueryResult={handleQueryResult}
                  filters={queryFilters}
                  filtersWhereClause={filtersWhereClause}
                  filtersParams={filtersParams}
                />
                {queryFilters.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Active Filters ({queryFilters.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {queryFilters.map((filter, index) => (
                          <Badge key={index} variant="secondary">
                            {filter.field} {filter.operator} {String(filter.value)}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="visual-filters" className="space-y-6">
                <QueryFilterBuilder
                  onFiltersChange={handleFiltersChange}
                  availableFields={availableFields}
                />
                
                {currentQuery && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Query Preview with Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-gray-50 p-4 rounded-md border font-mono text-sm">
                        <code className="text-blue-600">{currentQuery}</code>
                      </div>
                      {currentParams.length > 0 && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700">Parameters:</p>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {currentParams.map((param, index) => (
                              <Badge key={index} variant="outline">
                                ${index + 1}: {typeof param === 'string' ? `"${param}"` : String(param)}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="results" className="space-y-6">
                <QueryResultsGrid
                  data={queryResults?.rows || []}
                  isLoading={isQueryExecuting}
                  totalRows={queryResults?.rowCount || 0}
                  executionTime={queryResults?.executionTime || 0}
                  queryId={queryResults?.queryId}
                  runId={queryResults?.runId}
                  onRefresh={refreshResults}
                  onExport={handleExportResults}
                />
              </TabsContent>

              <TabsContent value="saved-queries" className="space-y-6">
                <SavedQueriesManager
                  onQuerySelect={handleQuerySelect}
                  onQueryExecute={handleQueryExecute}
                  currentUserId={currentUser?.id}
                  currentUserRole={currentUser?.role || 'analyst'}
                />
              </TabsContent>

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
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}