import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator, FileText, Send, Database, CreditCard, TrendingUp } from 'lucide-react';

const actionIcons = {
  calculate: Calculator,
  generateReport: FileText,
  sendNotification: Send,
  updateRecord: Database,
  processPayment: CreditCard,
  analyzeData: TrendingUp,
};

function ActionNode({ data, selected }: NodeProps) {
  const Icon = actionIcons[data.actionType as keyof typeof actionIcons] || Calculator;

  return (
    <Card className={`min-w-[200px] ${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
            <Icon className="w-4 h-4 text-blue-700" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">{data.label}</h3>
            <Badge className="text-xs bg-blue-50 text-blue-700 border-blue-200">
              Action
            </Badge>
          </div>
        </div>
        {data.description && (
          <p className="text-xs text-gray-500 mb-2">{data.description}</p>
        )}
        {data.config && (
          <div className="text-xs text-gray-600">
            <div className="font-medium">Configuration:</div>
            {data.actionType === 'calculate' && data.config.formula && (
              <div>Formula: {data.config.formula}</div>
            )}
            {data.actionType === 'generateReport' && data.config.template && (
              <div>Template: {data.config.template}</div>
            )}
            {data.actionType === 'processPayment' && data.config.amount && (
              <div>Amount: ${data.config.amount}</div>
            )}
          </div>
        )}
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-blue-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-blue-500"
      />
    </Card>
  );
}

export default memo(ActionNode);