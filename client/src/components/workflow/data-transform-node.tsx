import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { RefreshCw, MoreHorizontal } from 'lucide-react';

const DataTransformNode = ({ data }: NodeProps) => {
  return (
    <div className="bg-emerald-50 border border-emerald-200 shadow-sm p-3 rounded-md w-48">
      <div className="flex items-start justify-between">
        <div className="p-1 bg-emerald-100 rounded-md">
          <RefreshCw className="h-5 w-5 text-emerald-500" />
        </div>
        <button className="text-gray-500 hover:text-gray-700">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2">
        <div className="font-medium text-sm">{data.label}</div>
        <div className="text-xs text-gray-500 mt-1">{data.description}</div>
      </div>
      
      {/* Input and output handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="input" 
        className="w-3 h-3 bg-blue-500"
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="output" 
        className="w-3 h-3 bg-blue-500"
      />
    </div>
  );
};

export default memo(DataTransformNode);