import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Mail, MessageSquare, Phone, AlertCircle, Users } from 'lucide-react';

const notificationIcons = {
  email: Mail,
  sms: Phone,
  slack: MessageSquare,
  teams: Users,
  alert: AlertCircle,
  push: Bell,
};

function NotificationNode({ data, selected }: NodeProps) {
  const Icon = notificationIcons[data.notificationType as keyof typeof notificationIcons] || Bell;

  return (
    <Card className={`min-w-[200px] ${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
            <Icon className="w-4 h-4 text-purple-700" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">{data.label}</h3>
            <Badge className="text-xs bg-purple-50 text-purple-700 border-purple-200">
              Notification
            </Badge>
          </div>
        </div>
        {data.description && (
          <p className="text-xs text-gray-500 mb-2">{data.description}</p>
        )}
        {data.config && (
          <div className="text-xs text-gray-600">
            <div className="font-medium">Configuration:</div>
            {data.config.recipients && (
              <div>Recipients: {data.config.recipients}</div>
            )}
            {data.config.template && (
              <div>Template: {data.config.template}</div>
            )}
            {data.config.priority && (
              <div>Priority: {data.config.priority}</div>
            )}
          </div>
        )}
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-purple-500"
      />
    </Card>
  );
}

export default memo(NotificationNode);