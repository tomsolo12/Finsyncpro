import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

interface AutomationStatus {
  id: string;
  name: string;
  nextRun: string;
  status: 'active' | 'in_progress' | 'scheduled' | 'paused';
  progress: number;
}

interface AutomationStatusProps {
  automations: AutomationStatus[];
  onViewAll: () => void;
}

export default function AutomationStatus({ automations, onViewAll }: AutomationStatusProps) {
  const getStatusBadge = (status: AutomationStatus['status']) => {
    switch (status) {
      case 'active':
        return <Badge variant="outline" className="bg-success/10 text-success border-success/20">Active</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">In Progress</Badge>;
      case 'scheduled':
        return <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">Scheduled</Badge>;
      case 'paused':
        return <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">Paused</Badge>;
      default:
        return <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">Unknown</Badge>;
    }
  };

  const getProgressColor = (status: AutomationStatus['status']) => {
    switch (status) {
      case 'active':
      case 'in_progress':
        return 'bg-accent';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-card p-6">
      <h2 className="text-lg font-semibold text-primary mb-4">Active Automations</h2>
      
      {automations.map((automation, index) => (
        <div key={automation.id} className={`${index < automations.length - 1 ? 'border-b border-gray-100 pb-4 mb-4' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-medium text-secondary">{automation.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{automation.nextRun}</p>
            </div>
            {getStatusBadge(automation.status)}
          </div>
          <div className="mt-3">
            <Progress value={automation.progress} className="h-2.5 bg-gray-200">
              <div 
                className={`h-full ${getProgressColor(automation.status)} rounded-full`} 
                style={{ width: `${automation.progress}%` }}
              />
            </Progress>
          </div>
        </div>
      ))}

      <Button 
        variant="ghost" 
        className="mt-2 flex items-center justify-center w-full py-2 text-accent hover:text-accent-dark"
        onClick={onViewAll}
      >
        <Plus className="h-4 w-4 mr-1" />
        View All Automations
      </Button>
    </div>
  );
}
