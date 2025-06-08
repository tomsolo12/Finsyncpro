import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  PieChart as PieChartIcon,
  Download,
  RefreshCw
} from 'lucide-react';

interface FinancialChartsProps {
  financialData: any[];
  timeRange?: string;
}

export default function FinancialCharts({ financialData, timeRange = '12-months' }: FinancialChartsProps) {
  const [selectedChart, setSelectedChart] = useState('revenue-trends');
  const [selectedPeriod, setSelectedPeriod] = useState(timeRange);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Process financial data for charts
  const processRevenueData = () => {
    if (!financialData || financialData.length === 0) return [];
    
    // Group by month and calculate totals
    const monthlyData = financialData.reduce((acc: any, transaction: any) => {
      const date = new Date(transaction.transaction_date || transaction.date);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      if (!acc[monthKey]) {
        acc[monthKey] = { month: monthKey, revenue: 0, expenses: 0 };
      }
      
      const amount = parseFloat(transaction.amount) || 0;
      if (amount > 0) {
        acc[monthKey].revenue += amount;
      } else {
        acc[monthKey].expenses += Math.abs(amount);
      }
      
      return acc;
    }, {});
    
    return Object.values(monthlyData).map((data: any) => ({
      ...data,
      profit: data.revenue - data.expenses
    }));
  };

  const processExpenseBreakdown = () => {
    if (!financialData || financialData.length === 0) return [];
    
    const categoryTotals = financialData.reduce((acc: any, transaction: any) => {
      const category = transaction.category || 'Other';
      const amount = Math.abs(parseFloat(transaction.amount) || 0);
      
      if (parseFloat(transaction.amount) < 0) { // Only expenses
        acc[category] = (acc[category] || 0) + amount;
      }
      
      return acc;
    }, {});
    
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe', '#00c49f'];
    
    return Object.entries(categoryTotals).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    }));
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const revenueData = processRevenueData();
  const expenseBreakdown = processExpenseBreakdown();

  // Calculate KPIs from actual data
  const calculateKPIs = () => {
    if (!financialData || financialData.length === 0) {
      return [
        { title: 'Total Revenue', value: '$0', change: 'neutral', description: 'No data available' },
        { title: 'Total Expenses', value: '$0', change: 'neutral', description: 'No data available' },
        { title: 'Net Profit', value: '$0', change: 'neutral', description: 'No data available' },
        { title: 'Transactions', value: '0', change: 'neutral', description: 'No data available' }
      ];
    }

    const totalRevenue = financialData.filter(t => parseFloat(t.amount) > 0).reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalExpenses = financialData.filter(t => parseFloat(t.amount) < 0).reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
    const netProfit = totalRevenue - totalExpenses;
    const transactionCount = financialData.length;

    return [
      {
        title: 'Total Revenue',
        value: formatCurrency(totalRevenue),
        change: totalRevenue > 0 ? 'up' : 'neutral',
        description: `${financialData.filter(t => parseFloat(t.amount) > 0).length} transactions`
      },
      {
        title: 'Total Expenses', 
        value: formatCurrency(totalExpenses),
        change: totalExpenses > 0 ? 'down' : 'neutral',
        description: `${financialData.filter(t => parseFloat(t.amount) < 0).length} transactions`
      },
      {
        title: 'Net Profit',
        value: formatCurrency(netProfit),
        change: netProfit > 0 ? 'up' : netProfit < 0 ? 'down' : 'neutral',
        description: 'revenue minus expenses'
      },
      {
        title: 'Total Transactions',
        value: transactionCount.toString(),
        change: 'neutral',
        description: 'all recorded transactions'
      }
    ];
  };

  const kpiData = calculateKPIs();

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                {kpi.change === 'up' && <TrendingUp className="h-4 w-4 text-green-600" />}
                {kpi.change === 'down' && <TrendingDown className="h-4 w-4 text-red-600" />}
                {kpi.change === 'neutral' && <DollarSign className="h-4 w-4 text-gray-600" />}
              </div>
              <div className="flex items-baseline space-x-2">
                <p className="text-2xl font-bold">{kpi.value}</p>
                {kpi.change !== 'neutral' && (
                  <Badge 
                    className={
                      kpi.change === 'up' 
                        ? 'bg-green-100 text-green-800 border-green-200' 
                        : 'bg-red-100 text-red-800 border-red-200'
                    }
                  >
                    {kpi.change === 'up' ? '↑' : '↓'}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">{kpi.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Chart Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Financial Analytics
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3-months">3 Months</SelectItem>
                  <SelectItem value="6-months">6 Months</SelectItem>
                  <SelectItem value="12-months">12 Months</SelectItem>
                  <SelectItem value="ytd">Year to Date</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedChart} onValueChange={setSelectedChart}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="revenue-trends">Revenue & Expenses</TabsTrigger>
              <TabsTrigger value="expense-breakdown">Expense Categories</TabsTrigger>
            </TabsList>

            <TabsContent value="revenue-trends" className="mt-6">
              {revenueData.length > 0 ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={formatCurrency} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" />
                      <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                      <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} name="Profit" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-80 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No financial data available</p>
                    <p className="text-sm">Import transaction data to view analytics</p>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="expense-breakdown" className="mt-6">
              {expenseBreakdown.length > 0 ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {expenseBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-80 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <PieChartIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No expense data available</p>
                    <p className="text-sm">Import transaction data to view expense breakdown</p>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}