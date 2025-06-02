import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, FileText, DollarSign, Mail } from 'lucide-react';

const triggerIcons = {
  schedule: Calendar,
  webhook: Clock,
  fileUpload: FileText,
  threshold: DollarSign,
  email: Mail,
};

function TriggerNode({ data, selected }: NodeProps) {
  const Icon = triggerIcons[data.triggerType as keyof typeof triggerIcons] || Calendar;

  return (
    <Card className={`min-w-[200px] ${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
            <Icon className="w-4 h-4 text-green-700" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">{data.label}</h3>
            <Badge className="text-xs bg-green-50 text-green-700 border-green-200">
              Trigger
            </Badge>
          </div>
        </div>
        {data.description && (
          <p className="text-xs text-gray-500 mb-2">{data.description}</p>
        )}
        {data.config && (
          <div className="text-xs text-gray-600">
            <div className="font-medium">Configuration:</div>
            {data.triggerType === 'schedule' && data.config.schedule && (
              <div>Schedule: {data.config.schedule}</div>
            )}
            {data.triggerType === 'threshold' && data.config.amount && (
              <div>Threshold: ${data.config.amount}</div>
            )}
          </div>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-green-500"
      />
    </Card>
  );
}

export default memo(TriggerNode);