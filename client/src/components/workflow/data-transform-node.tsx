import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shuffle, Filter, Calculator, Database, FileText, BarChart } from 'lucide-react';

const transformIcons = {
  map: Shuffle,
  filter: Filter,
  aggregate: Calculator,
  join: Database,
  parse: FileText,
  analyze: BarChart,
};

function DataTransformNode({ data, selected }: NodeProps) {
  const Icon = transformIcons[data.transformType as keyof typeof transformIcons] || Shuffle;

  return (
    <Card className={`min-w-[200px] ${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
            <Icon className="w-4 h-4 text-orange-700" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">{data.label}</h3>
            <Badge className="text-xs bg-orange-50 text-orange-700 border-orange-200">
              Transform
            </Badge>
          </div>
        </div>
        {data.description && (
          <p className="text-xs text-gray-500 mb-2">{data.description}</p>
        )}
        {data.config && (
          <div className="text-xs text-gray-600">
            <div className="font-medium">Configuration:</div>
            {data.transformType === 'filter' && data.config.condition && (
              <div>Filter: {data.config.condition}</div>
            )}
            {data.transformType === 'aggregate' && data.config.operation && (
              <div>Operation: {data.config.operation}</div>
            )}
            {data.transformType === 'map' && data.config.mapping && (
              <div>Mapping: {data.config.mapping}</div>
            )}
          </div>
        )}
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-orange-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-orange-500"
      />
    </Card>
  );
}

export default memo(DataTransformNode);