import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle, ExternalLink, Copy, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Setup() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Configuration value copied successfully.",
    });
  };

  const toggleKeyVisibility = (keyName: string) => {
    setShowKeys(prev => ({ ...prev, [keyName]: !prev[keyName] }));
  };

  const integrationSteps = [
    {
      id: "plaid",
      name: "Plaid Banking API",
      description: "Connect to 11,000+ financial institutions for real-time banking data",
      status: "required",
      steps: [
        "Visit https://dashboard.plaid.com and create an account",
        "Navigate to Team Settings > Keys to get your credentials",
        "Copy your Client ID and Secret Key",
        "Add to your environment variables"
      ],
      envVars: {
        "PLAID_CLIENT_ID": "your_plaid_client_id_here",
        "PLAID_SECRET": "your_plaid_secret_key_here",
        "PLAID_ENV": "sandbox"
      },
      documentation: "https://plaid.com/docs/quickstart/"
    },
    {
      id: "stripe",
      name: "Stripe Payment Processing",
      description: "Process payments and monitor transaction data in real-time",
      status: "recommended",
      steps: [
        "Sign up at https://stripe.com",
        "Go to Developers > API keys in your dashboard",
        "Copy your Secret Key (starts with sk_)",
        "Configure webhook endpoints for real-time updates"
      ],
      envVars: {
        "STRIPE_SECRET_KEY": "sk_live_your_stripe_secret_key",
        "STRIPE_PUBLISHABLE_KEY": "pk_live_your_stripe_publishable_key",
        "STRIPE_WEBHOOK_SECRET": "whsec_your_webhook_secret"
      },
      documentation: "https://stripe.com/docs/api"
    },
    {
      id: "quickbooks",
      name: "QuickBooks Online",
      description: "Sync accounting data and financial records automatically",
      status: "optional",
      steps: [
        "Create an Intuit Developer account at https://developer.intuit.com",
        "Create a new app and select QuickBooks Online API",
        "Get your Client ID and Client Secret from the app dashboard",
        "Set up OAuth 2.0 redirect URI"
      ],
      envVars: {
        "QUICKBOOKS_CLIENT_ID": "your_quickbooks_client_id",
        "QUICKBOOKS_CLIENT_SECRET": "your_quickbooks_client_secret",
        "QUICKBOOKS_REDIRECT_URI": "https://your-domain.com/auth/quickbooks/callback"
      },
      documentation: "https://developer.intuit.com/app/developer/qbo/docs/get-started"
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "required":
        return <Badge variant="destructive">Required</Badge>;
      case "recommended":
        return <Badge variant="default">Recommended</Badge>;
      case "optional":
        return <Badge variant="secondary">Optional</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const generateEnvFile = () => {
    let envContent = "# FinSync Environment Configuration\n\n";
    envContent += "# Database Configuration\n";
    envContent += "DATABASE_URL=your_postgresql_connection_string\n";
    envContent += "SESSION_SECRET=your_random_session_secret_here\n\n";
    
    integrationSteps.forEach(integration => {
      envContent += `# ${integration.name}\n`;
      Object.entries(integration.envVars).forEach(([key, value]) => {
        envContent += `${key}=${value}\n`;
      });
      envContent += "\n";
    });
    
    envContent += "# Application Settings\n";
    envContent += "NODE_ENV=production\n";
    envContent += "PORT=5000\n";
    
    return envContent;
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
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-semibold text-primary mb-4">Banking Integration Setup</h1>
              <p className="text-gray-600 text-lg">
                Configure your financial service connections to enable real-time data processing and automated workflows.
              </p>
            </div>

            <Tabs defaultValue="integrations" className="space-y-6">
              <TabsList>
                <TabsTrigger value="integrations">Integration Guide</TabsTrigger>
                <TabsTrigger value="environment">Environment Setup</TabsTrigger>
                <TabsTrigger value="testing">Connection Testing</TabsTrigger>
              </TabsList>

              <TabsContent value="integrations" className="space-y-6">
                {integrationSteps.map((integration) => (
                  <Card key={integration.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CardTitle className="text-xl">{integration.name}</CardTitle>
                          {getStatusBadge(integration.status)}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(integration.documentation, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Documentation
                        </Button>
                      </div>
                      <p className="text-gray-600">{integration.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div>
                          <h4 className="font-medium mb-3">Setup Steps:</h4>
                          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                            {integration.steps.map((step, index) => (
                              <li key={index}>{step}</li>
                            ))}
                          </ol>
                        </div>
                        
                        <div>
                          <h4 className="font-medium mb-3">Environment Variables:</h4>
                          <div className="space-y-3">
                            {Object.entries(integration.envVars).map(([key, value]) => (
                              <div key={key} className="flex items-center gap-2">
                                <Label className="w-48 font-mono text-sm">{key}</Label>
                                <div className="flex-1 flex items-center gap-2">
                                  <Input
                                    type={showKeys[key] ? "text" : "password"}
                                    value={value}
                                    readOnly
                                    className="font-mono text-sm"
                                  />
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => toggleKeyVisibility(key)}
                                  >
                                    {showKeys[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copyToClipboard(`${key}=${value}`)}
                                  >
                                    <Copy className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="environment" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Complete Environment Configuration</CardTitle>
                    <p className="text-gray-600">
                      Copy this configuration to your .env file. Replace placeholder values with your actual API credentials.
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Textarea
                        value={generateEnvFile()}
                        readOnly
                        className="font-mono text-sm h-96"
                      />
                      <div className="flex gap-2">
                        <Button onClick={() => copyToClipboard(generateEnvFile())}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Configuration
                        </Button>
                        <Button variant="outline" onClick={() => {
                          const blob = new Blob([generateEnvFile()], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = '.env';
                          a.click();
                        }}>
                          Download as .env file
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Security Best Practices</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        Never commit API keys to version control
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        Use environment variables for all sensitive data
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        Regularly rotate API keys and access tokens
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        Use sandbox/test environments during development
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        Monitor API usage and set up alerts for unusual activity
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="testing" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Test Your Integrations</CardTitle>
                    <p className="text-gray-600">
                      Verify that your API connections are working correctly before going live.
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {integrationSteps.map((integration) => (
                          <div key={integration.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{integration.name}</h4>
                              <AlertCircle className="h-5 w-5 text-yellow-500" />
                            </div>
                            <p className="text-sm text-gray-600 mb-3">
                              Not configured
                            </p>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => window.location.href = '/integrations'}
                            >
                              Configure
                            </Button>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium text-yellow-800">Configuration Required</h4>
                            <p className="text-yellow-700 text-sm mt-1">
                              Add your API credentials to the environment configuration to enable real-time financial data processing.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}