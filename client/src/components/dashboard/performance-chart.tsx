import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PerformanceData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

interface PerformanceChartProps {
  data: PerformanceData[];
}

type MetricType = 'revenue' | 'expenses' | 'profit';

export default function PerformanceChart({ data }: PerformanceChartProps) {
  const [activeMetric, setActiveMetric] = useState<MetricType>('revenue');

  const metrics: Record<MetricType, { label: string, color: string }> = {
    revenue: { label: 'Revenue', color: 'hsl(var(--accent))' },
    expenses: { label: 'Expenses', color: 'hsl(var(--secondary))' },
    profit: { label: 'Profit', color: 'hsl(var(--success))' }
  };

  const handleMetricChange = (metric: MetricType) => {
    setActiveMetric(metric);
  };

  return (
    <Card className="bg-white rounded-xl shadow-card p-6 lg:col-span-2">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-primary">Financial Performance</h2>
        <div className="flex space-x-2">
          {Object.entries(metrics).map(([key, { label }]) => (
            <Button
              key={key}
              variant={activeMetric === key ? "outline" : "ghost"}
              className={`${
                activeMetric === key 
                  ? "bg-accent/10 text-accent border-accent/20" 
                  : "text-gray-600 hover:bg-gray-100"
              } px-3 py-1 rounded-md text-sm font-medium`}
              onClick={() => handleMetricChange(key as MetricType)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12, fill: 'hsl(var(--secondary))' }}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: 'hsl(var(--secondary))' }}
              tickFormatter={(value) => `$${value/1000}k`}
            />
            <Tooltip 
              formatter={(value: number) => [`$${value.toLocaleString()}`, metrics[activeMetric].label]}
              labelFormatter={(label) => `Month: ${label}`}
            />
            <Line
              type="monotone"
              dataKey={activeMetric}
              stroke={metrics[activeMetric].color}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6, strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
