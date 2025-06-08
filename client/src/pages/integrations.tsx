import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Settings, CheckCircle, AlertCircle, ExternalLink, Trash2, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Integration {
  id: string;
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  lastSync: string;
  accountCount?: number;
  description: string;
  logo: string;
}

export default function Integrations() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [accountId, setAccountId] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch integrations
  const { data: integrations = [], isLoading } = useQuery({
    queryKey: ['/api/integrations'],
    queryFn: async () => {
      // Sample integrations data
      return [
        {
          id: "chase",
          name: "Chase Bank",
          type: "Banking",
          status: "connected" as const,
          lastSync: "2 minutes ago",
          accountCount: 3,
          description: "Connect Chase business accounts for automated transaction tracking",
          logo: "🏦"
        },
        {
          id: "quickbooks",
          name: "QuickBooks Online",
          type: "Accounting",
          status: "connected" as const,
          lastSync: "1 hour ago",
          accountCount: 1,
          description: "Sync financial data with QuickBooks for comprehensive reporting",
          logo: "📊"
        },
        {
          id: "stripe",
          name: "Stripe",
          type: "Payment Processing",
          status: "pending" as const,
          lastSync: "Never",
          accountCount: 0,
          description: "Connect Stripe for automated payment processing and reconciliation",
          logo: "💳"
        },
        {
          id: "plaid",
          name: "Plaid Banking API",
          type: "Banking Aggregator",
          status: "disconnected" as const,
          lastSync: "Never",
          accountCount: 0,
          description: "Connect multiple bank accounts through Plaid's secure API",
          logo: "🔗"
        },
        {
          id: "paypal",
          name: "PayPal Business",
          type: "Payment Processing",
          status: "error" as const,
          lastSync: "3 days ago",
          accountCount: 1,
          description: "Integration with PayPal business account for transaction monitoring",
          logo: "💰"
        }
      ];
    }
  });

  // Connect integration mutation
  const connectMutation = useMutation({
    mutationFn: async (integrationData: { id: string; apiKey: string; accountId?: string; webhookUrl?: string }) => {
      const res = await apiRequest("POST", `/api/integrations/${integrationData.id}/connect`, integrationData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/integrations'] });
      toast({
        title: "Integration connected",
        description: "Successfully connected to the financial service.",
      });
      setSelectedIntegration(null);
      setApiKey("");
      setAccountId("");
      setWebhookUrl("");
    },
    onError: (error: Error) => {
      toast({
        title: "Connection failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Disconnect integration mutation
  const disconnectMutation = useMutation({
    mutationFn: async (integrationId: string) => {
      const res = await apiRequest("POST", `/api/integrations/${integrationId}/disconnect`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/integrations'] });
      toast({
        title: "Integration disconnected",
        description: "Successfully disconnected from the financial service.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Disconnection failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Sync integration mutation
  const syncMutation = useMutation({
    mutationFn: async (integrationId: string) => {
      const res = await apiRequest("POST", `/api/integrations/${integrationId}/sync`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/integrations'] });
      toast({
        title: "Sync initiated",
        description: "Data synchronization has been started.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Sync failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleConnect = (integrationId: string) => {
    if (!apiKey.trim()) {
      toast({
        title: "API Key required",
        description: "Please enter your API key to connect.",
        variant: "destructive",
      });
      return;
    }

    connectMutation.mutate({
      id: integrationId,
      apiKey: apiKey.trim(),
      accountId: accountId.trim() || undefined,
      webhookUrl: webhookUrl.trim() || undefined,
    });
  };

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <Badge variant="default" className="bg-green-100 text-green-800">Connected</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      case 'disconnected':
        return <Badge variant="outline">Disconnected</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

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
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-primary">Financial Integrations</h1>
                <p className="text-gray-600 mt-1">Connect your banking and financial services for automated data processing</p>
              </div>
              <div className="mt-3 md:mt-0 flex space-x-3">
                <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/integrations'] })}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh All
                </Button>
              </div>
            </div>

            {/* Integration Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Connected</p>
                      <p className="text-2xl font-bold text-green-600">
                        {integrations.filter(i => i.status === 'connected').length}
                      </p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {integrations.filter(i => i.status === 'pending').length}
                      </p>
                    </div>
                    <AlertCircle className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Errors</p>
                      <p className="text-2xl font-bold text-red-600">
                        {integrations.filter(i => i.status === 'error').length}
                      </p>
                    </div>
                    <AlertCircle className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Accounts</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {integrations.reduce((sum, i) => sum + (i.accountCount || 0), 0)}
                      </p>
                    </div>
                    <ExternalLink className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Integrations Table */}
            <Card>
              <CardHeader>
                <CardTitle>Available Integrations</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">Loading integrations...</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Service</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Sync</TableHead>
                        <TableHead>Accounts</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {integrations.map((integration) => (
                        <TableRow key={integration.id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <span className="text-2xl">{integration.logo}</span>
                              <div>
                                <p className="font-medium">{integration.name}</p>
                                <p className="text-sm text-gray-500">{integration.description}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{integration.type}</TableCell>
                          <TableCell>{getStatusBadge(integration.status)}</TableCell>
                          <TableCell>{integration.lastSync}</TableCell>
                          <TableCell>{integration.accountCount || 0}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {integration.status === 'connected' ? (
                                <>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => syncMutation.mutate(integration.id)}
                                    disabled={syncMutation.isPending}
                                  >
                                    <RefreshCw className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => disconnectMutation.mutate(integration.id)}
                                    disabled={disconnectMutation.isPending}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              ) : (
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button 
                                      size="sm"
                                      onClick={() => setSelectedIntegration(integration.id)}
                                    >
                                      <Plus className="h-4 w-4 mr-2" />
                                      Connect
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Connect to {integration.name}</DialogTitle>
                                      <DialogDescription>
                                        {integration.description}
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div>
                                        <Label htmlFor="apiKey">API Key *</Label>
                                        <Input
                                          id="apiKey"
                                          type="password"
                                          placeholder="Enter your API key"
                                          value={apiKey}
                                          onChange={(e) => setApiKey(e.target.value)}
                                        />
                                      </div>
                                      
                                      {integration.type === "Banking" && (
                                        <div>
                                          <Label htmlFor="accountId">Account ID (Optional)</Label>
                                          <Input
                                            id="accountId"
                                            placeholder="Specific account to connect"
                                            value={accountId}
                                            onChange={(e) => setAccountId(e.target.value)}
                                          />
                                        </div>
                                      )}
                                      
                                      <div>
                                        <Label htmlFor="webhookUrl">Webhook URL (Optional)</Label>
                                        <Input
                                          id="webhookUrl"
                                          placeholder="https://your-domain.com/webhook"
                                          value={webhookUrl}
                                          onChange={(e) => setWebhookUrl(e.target.value)}
                                        />
                                      </div>
                                      
                                      <div className="flex justify-end space-x-2">
                                        <Button variant="outline" onClick={() => setSelectedIntegration(null)}>
                                          Cancel
                                        </Button>
                                        <Button 
                                          onClick={() => handleConnect(integration.id)}
                                          disabled={connectMutation.isPending}
                                        >
                                          {connectMutation.isPending ? "Connecting..." : "Connect"}
                                        </Button>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}