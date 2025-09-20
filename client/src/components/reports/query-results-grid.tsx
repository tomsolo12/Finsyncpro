import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Download,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  BarChart3,
  PieChart,
  TrendingUp,
  Table as TableIcon,
  Eye,
  Copy,
  FileSpreadsheet
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

interface QueryResultsGridProps {
  data: any[];
  columns?: string[];
  isLoading?: boolean;
  error?: string;
  totalRows?: number;
  executionTime?: number;
  queryId?: number;
  runId?: number;
  onRefresh?: () => void;
  onExport?: (format: 'csv' | 'excel' | 'json') => void;
}

interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

interface ChartConfig {
  type: 'bar' | 'line' | 'pie';
  xAxis: string;
  yAxis: string;
  aggregation?: 'sum' | 'count' | 'avg' | 'max' | 'min';
}

const CHART_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

export default function QueryResultsGrid({
  data = [],
  columns = [],
  isLoading = false,
  error = null,
  totalRows = 0,
  executionTime = 0,
  queryId,
  runId,
  onRefresh,
  onExport
}: QueryResultsGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('table');
  const [chartConfig, setChartConfig] = useState<ChartConfig>({
    type: 'bar',
    xAxis: columns[0] || '',
    yAxis: columns[1] || '',
    aggregation: 'sum'
  });

  const { toast } = useToast();

  // Auto-detect column types
  const columnTypes = useMemo(() => {
    if (!data.length) return {};
    
    const types: Record<string, 'string' | 'number' | 'date' | 'boolean'> = {};
    const sample = data[0];
    
    Object.keys(sample).forEach(key => {
      const value = sample[key];
      if (typeof value === 'number') {
        types[key] = 'number';
      } else if (typeof value === 'boolean') {
        types[key] = 'boolean';
      } else if (value && !isNaN(Date.parse(value))) {
        types[key] = 'date';
      } else {
        types[key] = 'string';
      }
    });
    
    return types;
  }, [data]);

  // Get numeric columns for charts
  const numericColumns = useMemo(() => {
    return Object.keys(columnTypes).filter(key => columnTypes[key] === 'number');
  }, [columnTypes]);

  // Get all column names
  const allColumns = useMemo(() => {
    if (columns.length > 0) return columns;
    if (data.length > 0) return Object.keys(data[0]);
    return [];
  }, [columns, data]);

  // Filtered and sorted data
  const processedData = useMemo(() => {
    let filtered = data;

    // Apply search filter
    if (searchQuery) {
      filtered = data.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (sortConfig) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        
        let comparison = 0;
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          comparison = aVal - bVal;
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }
        
        return sortConfig.direction === 'desc' ? -comparison : comparison;
      });
    }

    return filtered;
  }, [data, searchQuery, sortConfig]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return processedData.slice(startIndex, startIndex + pageSize);
  }, [processedData, currentPage, pageSize]);

  // Chart data processing
  const chartData = useMemo(() => {
    if (!chartConfig.xAxis || !chartConfig.yAxis || !data.length) return [];
    
    const grouped = data.reduce((acc, row) => {
      const xValue = row[chartConfig.xAxis];
      const yValue = Number(row[chartConfig.yAxis]) || 0;
      
      if (!acc[xValue]) {
        acc[xValue] = { name: String(xValue), values: [] };
      }
      acc[xValue].values.push(yValue);
      
      return acc;
    }, {} as Record<string, { name: string, values: number[] }>);

    return Object.values(grouped).map(group => {
      let aggregatedValue = 0;
      const { values } = group;
      
      switch (chartConfig.aggregation) {
        case 'sum':
          aggregatedValue = values.reduce((sum, val) => sum + val, 0);
          break;
        case 'avg':
          aggregatedValue = values.reduce((sum, val) => sum + val, 0) / values.length;
          break;
        case 'count':
          aggregatedValue = values.length;
          break;
        case 'max':
          aggregatedValue = Math.max(...values);
          break;
        case 'min':
          aggregatedValue = Math.min(...values);
          break;
        default:
          aggregatedValue = values.reduce((sum, val) => sum + val, 0);
      }
      
      return {
        name: group.name,
        value: aggregatedValue
      };
    }).slice(0, 20); // Limit to 20 items for readability
  }, [data, chartConfig]);

  const handleSort = (key: string) => {
    setSortConfig(current => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleExport = async (format: 'csv' | 'excel' | 'json') => {
    try {
      if (onExport) {
        onExport(format);
        return;
      }

      const exportData = selectedColumns.length > 0 
        ? processedData.map(row => 
            Object.fromEntries(selectedColumns.map(col => [col, row[col]]))
          )
        : processedData;

      if (format === 'json') {
        const jsonBlob = new Blob([JSON.stringify(exportData, null, 2)], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(jsonBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `query-results-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else if (format === 'csv') {
        if (exportData.length === 0) {
          toast({
            title: "No data to export",
            description: "There are no rows to export.",
            variant: "destructive",
          });
          return;
        }

        const headers = Object.keys(exportData[0]).join(',');
        const csvData = exportData.map(row => 
          Object.values(row).map(val => 
            typeof val === 'string' && val.includes(',') ? `"${val}"` : val
          ).join(',')
        ).join('\n');
        
        const csvBlob = new Blob([`${headers}\n${csvData}`], {
          type: 'text/csv'
        });
        const url = URL.createObjectURL(csvBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `query-results-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      toast({
        title: "Export successful",
        description: `Data exported as ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export data",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Cell content copied successfully",
    });
  };

  const getSortIcon = (column: string) => {
    if (sortConfig?.key !== column) return <ArrowUpDown className="h-4 w-4" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="h-4 w-4" />
      : <ArrowDown className="h-4 w-4" />;
  };

  const totalPages = Math.ceil(processedData.length / pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortConfig, pageSize]);

  useEffect(() => {
    if (allColumns.length > 0) {
      setChartConfig(prev => ({
        ...prev,
        xAxis: prev.xAxis || allColumns[0],
        yAxis: prev.yAxis || numericColumns[0] || allColumns[1] || allColumns[0]
      }));
    }
  }, [allColumns, numericColumns]);

  if (error) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-red-600">
            <p className="font-medium">Query execution failed</p>
            <p className="text-sm mt-2 text-red-500">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4" data-testid="query-results-grid">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TableIcon className="h-5 w-5" />
              Query Results
              {totalRows > 0 && (
                <Badge variant="outline">
                  {totalRows.toLocaleString()} row{totalRows !== 1 ? 's' : ''}
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center space-x-2">
              {executionTime > 0 && (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  {executionTime}ms
                </Badge>
              )}
              {onRefresh && (
                <Button variant="outline" size="sm" onClick={onRefresh}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
              <span className="ml-2 text-gray-600">Executing query...</span>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <TableIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No data available</p>
              <p className="text-sm">Execute a query to see results here.</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="table" className="flex items-center gap-2">
                  <TableIcon className="h-4 w-4" />
                  Table View
                </TabsTrigger>
                <TabsTrigger value="charts" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Charts
                </TabsTrigger>
              </TabsList>

              <TabsContent value="table" className="space-y-4">
                {/* Table Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="h-4 w-4 absolute left-3 top-2.5 text-gray-400" />
                      <Input
                        placeholder="Search results..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                        data-testid="input-search-results"
                      />
                    </div>
                    <Select value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value))}>
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                        <SelectItem value="200">200</SelectItem>
                      </SelectContent>
                    </Select>
                    <span className="text-sm text-gray-500">rows per page</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleExport('csv')}
                      data-testid="button-export-csv"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      CSV
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleExport('json')}
                      data-testid="button-export-json"
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      JSON
                    </Button>
                  </div>
                </div>

                {/* Data Table */}
                <div className="border rounded-md">
                  <ScrollArea className="w-full">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {allColumns.map((column) => (
                            <TableHead 
                              key={column}
                              className="cursor-pointer select-none"
                              onClick={() => handleSort(column)}
                            >
                              <div className="flex items-center space-x-1">
                                <span>{column}</span>
                                {getSortIcon(column)}
                              </div>
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedData.map((row, index) => (
                          <TableRow key={index}>
                            {allColumns.map((column) => (
                              <TableCell 
                                key={column}
                                className="max-w-64 truncate cursor-pointer hover:bg-gray-50"
                                onClick={() => copyToClipboard(String(row[column] || ''))}
                                title="Click to copy"
                              >
                                {row[column] === null || row[column] === undefined 
                                  ? <span className="text-gray-400">null</span>
                                  : String(row[column])
                                }
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, processedData.length)} of {processedData.length} entries
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>
                      
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const pageNum = currentPage <= 3 
                            ? i + 1
                            : currentPage >= totalPages - 2
                            ? totalPages - 4 + i
                            : currentPage - 2 + i;
                          
                          if (pageNum < 1 || pageNum > totalPages) return null;
                          
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className="w-8"
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="charts" className="space-y-4">
                <div className="grid grid-cols-12 gap-4">
                  {/* Chart Configuration */}
                  <div className="col-span-12 md:col-span-4 space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Chart Configuration</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label>Chart Type</Label>
                          <Select 
                            value={chartConfig.type} 
                            onValueChange={(value: 'bar' | 'line' | 'pie') => 
                              setChartConfig(prev => ({ ...prev, type: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="bar">Bar Chart</SelectItem>
                              <SelectItem value="line">Line Chart</SelectItem>
                              <SelectItem value="pie">Pie Chart</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>X-Axis (Category)</Label>
                          <Select 
                            value={chartConfig.xAxis} 
                            onValueChange={(value) => 
                              setChartConfig(prev => ({ ...prev, xAxis: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {allColumns.map(col => (
                                <SelectItem key={col} value={col}>{col}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Y-Axis (Values)</Label>
                          <Select 
                            value={chartConfig.yAxis} 
                            onValueChange={(value) => 
                              setChartConfig(prev => ({ ...prev, yAxis: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {numericColumns.length > 0 
                                ? numericColumns.map(col => (
                                    <SelectItem key={col} value={col}>{col}</SelectItem>
                                  ))
                                : allColumns.map(col => (
                                    <SelectItem key={col} value={col}>{col}</SelectItem>
                                  ))
                              }
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Aggregation</Label>
                          <Select 
                            value={chartConfig.aggregation} 
                            onValueChange={(value: 'sum' | 'count' | 'avg' | 'max' | 'min') => 
                              setChartConfig(prev => ({ ...prev, aggregation: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="sum">Sum</SelectItem>
                              <SelectItem value="count">Count</SelectItem>
                              <SelectItem value="avg">Average</SelectItem>
                              <SelectItem value="max">Maximum</SelectItem>
                              <SelectItem value="min">Minimum</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Chart Display */}
                  <div className="col-span-12 md:col-span-8">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">
                          {chartConfig.type === 'bar' ? 'Bar Chart' : 
                           chartConfig.type === 'line' ? 'Line Chart' : 'Pie Chart'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {chartData.length === 0 ? (
                          <div className="h-80 flex items-center justify-center text-gray-500">
                            <div className="text-center">
                              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                              <p>No chart data available</p>
                              <p className="text-sm">Select numeric columns to generate charts.</p>
                            </div>
                          </div>
                        ) : (
                          <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                              {chartConfig.type === 'bar' ? (
                                <BarChart data={chartData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="name" />
                                  <YAxis />
                                  <Tooltip />
                                  <Bar dataKey="value" fill={CHART_COLORS[0]} />
                                </BarChart>
                              ) : chartConfig.type === 'line' ? (
                                <LineChart data={chartData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="name" />
                                  <YAxis />
                                  <Tooltip />
                                  <Legend />
                                  <Line type="monotone" dataKey="value" stroke={CHART_COLORS[0]} strokeWidth={2} />
                                </LineChart>
                              ) : (
                                <RechartsPieChart>
                                  <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                  >
                                    {chartData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                    ))}
                                  </Pie>
                                  <Tooltip />
                                </RechartsPieChart>
                              )}
                            </ResponsiveContainer>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}