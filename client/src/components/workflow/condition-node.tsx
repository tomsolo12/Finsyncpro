import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitBranch, DollarSign, Calendar, FileCheck, Users, AlertTriangle } from 'lucide-react';

const conditionIcons = {
  amount: DollarSign,
  date: Calendar,
  approval: FileCheck,
  userRole: Users,
  threshold: AlertTriangle,
  branch: GitBranch,
};

function ConditionNode({ data, selected }: NodeProps) {
  const Icon = conditionIcons[data.conditionType as keyof typeof conditionIcons] || GitBranch;

  return (
    <Card className={`min-w-[200px] ${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center">
            <Icon className="w-4 h-4 text-yellow-700" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">{data.label}</h3>
            <Badge className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">
              Condition
            </Badge>
          </div>
        </div>
        {data.description && (
          <p className="text-xs text-gray-500 mb-2">{data.description}</p>
        )}
        {data.config && (
          <div className="text-xs text-gray-600">
            <div className="font-medium">Configuration:</div>
            {data.conditionType === 'amount' && data.config.operator && data.config.value && (
              <div>Amount {data.config.operator} ${data.config.value}</div>
            )}
            {data.conditionType === 'approval' && data.config.requiredApprovals && (
              <div>Required: {data.config.requiredApprovals} approvals</div>
            )}
            {data.conditionType === 'userRole' && data.config.roles && (
              <div>Roles: {data.config.roles.join(', ')}</div>
            )}
          </div>
        )}
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-yellow-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="true"
        className="w-3 h-3 bg-green-500"
        style={{ top: '60%' }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="false"
        className="w-3 h-3 bg-red-500"
        style={{ top: '80%' }}
      />
      <div className="absolute right-2 top-1/2 text-xs text-gray-500">
        <div style={{ marginTop: '8px' }}>✓</div>
        <div style={{ marginTop: '4px' }}>✗</div>
      </div>
    </Card>
  );
}

export default memo(ConditionNode);