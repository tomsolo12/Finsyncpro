import { useState, useCallback, useRef, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  NodeTypes,
  EdgeTypes,
  MarkerType,
  Panel
} from "reactflow";
import { nanoid } from "nanoid";
import "reactflow/dist/style.css";

import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Save, 
  Play, 
  Plus, 
  ChevronsUp, 
  ChevronsDown, 
  Filter, 
  X, 
  Settings, 
  ArrowLeft, 
  Loader2 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Define custom node types
import TriggerNode from "@/components/workflow/trigger-node";
import ActionNode from "@/components/workflow/action-node";
import ConditionNode from "@/components/workflow/condition-node";
import NotificationNode from "@/components/workflow/notification-node";
import DataTransformNode from "@/components/workflow/data-transform-node";

// Import query client
import { apiRequest, queryClient } from "@/lib/queryClient";

const nodeTypes: NodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  notification: NotificationNode,
  dataTransform: DataTransformNode
};

export default function WorkflowBuilder() {
  const [match, params] = useRoute("/workflow-builder/:id?");
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [workflowData, setWorkflowData] = useState({
    name: "Untitled Workflow",
    description: ""
  });
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const { toast } = useToast();
  const workflowId = params?.id ? parseInt(params.id) : undefined;
  const isNewWorkflow = !workflowId;

  // Fetch workflow steps (node types)
  const { data: workflowSteps = [], isLoading: stepsLoading } = useQuery({
    queryKey: ['/api/workflow-steps'],
    enabled: true,
  });

  // If editing, fetch existing workflow
  const { 
    data: existingWorkflow, 
    isLoading: workflowLoading 
  } = useQuery({
    queryKey: [`/api/workflows/${workflowId}`],
    enabled: !!workflowId,
  });
  
  // Effect to handle loading existing workflow data
  useEffect(() => {
    if (existingWorkflow) {
      // Set form data
      setWorkflowData({
        name: existingWorkflow.name,
        description: existingWorkflow.description || ""
      });
      
      // Load workflow diagram
      if (existingWorkflow.config?.nodes) {
        setNodes(existingWorkflow.config.nodes);
      }
      if (existingWorkflow.config?.edges) {
        setEdges(existingWorkflow.config.edges);
      }
    }
  }, [existingWorkflow, setNodes, setEdges]);

  // Save workflow mutation
  const saveWorkflowMutation = useMutation({
    mutationFn: async (workflowData: any) => {
      const url = isNewWorkflow 
        ? "/api/workflows" 
        : `/api/workflows/${workflowId}`;
      const method = isNewWorkflow ? "POST" : "PUT";
      
      const res = await apiRequest(method, url, workflowData);
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Workflow saved",
        description: "Your workflow has been saved successfully",
        variant: "default",
      });
      
      // If new workflow, redirect to edit page
      if (isNewWorkflow) {
        navigate(`/workflow-builder/${data.id}`);
      }
      
      // Invalidate queries to refetch workflow lists
      queryClient.invalidateQueries({ queryKey: ['/api/workflows'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save workflow",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Handle connection between nodes
  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(
      { 
        ...params, 
        animated: true, 
        style: { stroke: '#3498db' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#3498db',
        },
      }, 
      eds
    )),
    [setEdges]
  );

  // Handle dropping nodes from the panel onto the canvas
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const stepData = JSON.parse(event.dataTransfer.getData('application/reactflow'));

      // Check if the dropped element is valid
      if (!stepData) return;

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode = {
        id: `${stepData.type}-${nanoid(6)}`,
        type: stepData.type,
        position,
        data: { 
          ...stepData,
          label: stepData.name,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  // Handle saving the workflow
  const handleSave = () => {
    const workflow = {
      name: workflowData.name,
      description: workflowData.description,
      config: {
        nodes,
        edges
      }
    };
    
    saveWorkflowMutation.mutate(workflow);
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setWorkflowData({
      ...workflowData,
      [e.target.name]: e.target.value
    });
  };

  const handleBackToList = () => {
    navigate('/workflows');
  };

  const isLoading = workflowLoading || stepsLoading || saveWorkflowMutation.isPending;

  // Group steps by category
  const stepsByCategory = workflowSteps.reduce((acc: any, step: any) => {
    const category = step.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(step);
    return acc;
  }, {});

  return (
    <div className="min-h-screen flex">
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <div className={`md:static fixed inset-y-0 left-0 z-50 transition-transform duration-300 transform ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}>
        <Sidebar />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto bg-background p-0">
          <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="bg-white border-b p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <Button variant="outline" className="text-secondary" onClick={handleBackToList}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Workflows
                </Button>
                <div>
                  <Input 
                    name="name"
                    className="text-lg font-semibold border-none focus-visible:ring-0 px-0 h-auto" 
                    value={workflowData.name}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  onClick={handleSave}
                  disabled={isLoading}
                >
                  {saveWorkflowMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save
                    </>
                  )}
                </Button>
                <Button variant="outline">
                  <Play className="mr-2 h-4 w-4" />
                  Test
                </Button>
              </div>
            </div>
            
            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden">
              {/* Flow Canvas */}
              <div className="flex-1 h-full overflow-hidden" ref={reactFlowWrapper}>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onInit={setReactFlowInstance}
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  nodeTypes={nodeTypes}
                  fitView
                  proOptions={{ hideAttribution: true }}
                >
                  <Controls />
                  <MiniMap />
                  <Background />
                  
                  <Panel position="top-left" className="mt-2 ml-2">
                    <Textarea 
                      name="description"
                      placeholder="Workflow description (optional)"
                      className="w-72 text-sm resize-none"
                      value={workflowData.description}
                      onChange={handleInputChange}
                    />
                  </Panel>
                </ReactFlow>
              </div>
              
              {/* Sidebar - Workflow Steps Palette */}
              <div className="w-72 bg-white border-l flex flex-col">
                <div className="p-4 border-b">
                  <h3 className="font-semibold mb-1">Workflow Steps</h3>
                  <p className="text-sm text-gray-500">Drag steps onto the canvas</p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4">
                  {Object.entries(stepsByCategory).map(([category, steps]: [string, any]) => (
                    <div key={category} className="mb-6">
                      <h4 className="text-sm font-medium mb-2 text-secondary">{category}</h4>
                      <div className="space-y-2">
                        {steps.map((step: any) => (
                          <div
                            key={step.id}
                            className="p-3 bg-gray-50 rounded-md border cursor-move hover:bg-gray-100 transition-colors"
                            draggable
                            onDragStart={(event) => {
                              event.dataTransfer.setData('application/reactflow', JSON.stringify(step));
                              event.dataTransfer.effectAllowed = 'move';
                            }}
                          >
                            <div className="font-medium text-sm">{step.name}</div>
                            <div className="text-xs text-gray-500 mt-1">{step.description}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t p-4">
                  <Button variant="outline" className="w-full">
                    <Settings className="h-4 w-4 mr-2" />
                    Workflow Settings
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}