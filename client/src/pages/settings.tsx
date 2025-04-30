import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent,
  CardFooter
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  User, 
  Bell, 
  Lock, 
  Building, 
  Share2, 
  Shield,
  ChevronRight,
  Plus
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSaveSettings = () => {
    toast({
      title: "Settings saved",
      description: "Your changes have been saved successfully.",
    });
  };

  const handleResetSettings = () => {
    toast({
      title: "Settings reset",
      description: "Your settings have been reset to default values.",
    });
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
          <div className="max-w-5xl mx-auto">
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-primary">Settings</h1>
              <p className="text-gray-500 mt-1">Manage your account settings and preferences</p>
            </div>
            
            <Tabs defaultValue="profile" className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-1">
                <TabsList className="grid grid-cols-3 md:grid-cols-6 gap-2">
                  <TabsTrigger value="profile" className="flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    <span className="hidden md:inline">Profile</span>
                  </TabsTrigger>
                  <TabsTrigger value="company" className="flex items-center">
                    <Building className="h-4 w-4 mr-2" />
                    <span className="hidden md:inline">Company</span>
                  </TabsTrigger>
                  <TabsTrigger value="notifications" className="flex items-center">
                    <Bell className="h-4 w-4 mr-2" />
                    <span className="hidden md:inline">Notifications</span>
                  </TabsTrigger>
                  <TabsTrigger value="security" className="flex items-center">
                    <Lock className="h-4 w-4 mr-2" />
                    <span className="hidden md:inline">Security</span>
                  </TabsTrigger>
                  <TabsTrigger value="integrations" className="flex items-center">
                    <Share2 className="h-4 w-4 mr-2" />
                    <span className="hidden md:inline">Integrations</span>
                  </TabsTrigger>
                  <TabsTrigger value="permissions" className="flex items-center">
                    <Shield className="h-4 w-4 mr-2" />
                    <span className="hidden md:inline">Permissions</span>
                  </TabsTrigger>
                </TabsList>
              </div>
              
              {/* Profile Settings */}
              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Settings</CardTitle>
                    <CardDescription>
                      Update your personal information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="first-name">First Name</Label>
                        <Input id="first-name" placeholder="First name" defaultValue={user?.username?.split(' ')[0] || ""} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last-name">Last Name</Label>
                        <Input id="last-name" placeholder="Last name" defaultValue={user?.username?.split(' ')[1] || ""} />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" type="email" placeholder="example@company.com" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="job-title">Job Title</Label>
                      <Input id="job-title" placeholder="Finance Manager" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Select defaultValue="finance">
                        <SelectTrigger id="department">
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="finance">Finance</SelectItem>
                          <SelectItem value="accounting">Accounting</SelectItem>
                          <SelectItem value="operations">Operations</SelectItem>
                          <SelectItem value="it">IT</SelectItem>
                          <SelectItem value="management">Management</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Select defaultValue="america-new_york">
                        <SelectTrigger id="timezone">
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="america-new_york">America/New York (EDT)</SelectItem>
                          <SelectItem value="america-chicago">America/Chicago (CDT)</SelectItem>
                          <SelectItem value="america-denver">America/Denver (MDT)</SelectItem>
                          <SelectItem value="america-los_angeles">America/Los Angeles (PDT)</SelectItem>
                          <SelectItem value="europe-london">Europe/London (BST)</SelectItem>
                          <SelectItem value="asia-tokyo">Asia/Tokyo (JST)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={handleResetSettings}>Reset</Button>
                    <Button onClick={handleSaveSettings}>Save Changes</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
              
              {/* Company Settings */}
              <TabsContent value="company">
                <Card>
                  <CardHeader>
                    <CardTitle>Company Information</CardTitle>
                    <CardDescription>
                      Manage your company details and preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="company-name">Company Name</Label>
                      <Input id="company-name" placeholder="Acme Inc." />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="industry">Industry</Label>
                        <Select defaultValue="tech">
                          <SelectTrigger id="industry">
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="tech">Technology</SelectItem>
                            <SelectItem value="finance">Financial Services</SelectItem>
                            <SelectItem value="healthcare">Healthcare</SelectItem>
                            <SelectItem value="manufacturing">Manufacturing</SelectItem>
                            <SelectItem value="retail">Retail</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company-size">Company Size</Label>
                        <Select defaultValue="medium">
                          <SelectTrigger id="company-size">
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="small">Small (1-50 employees)</SelectItem>
                            <SelectItem value="medium">Medium (51-250 employees)</SelectItem>
                            <SelectItem value="large">Large (251-1000 employees)</SelectItem>
                            <SelectItem value="enterprise">Enterprise (1000+ employees)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="fiscal-year">Fiscal Year Start</Label>
                      <Select defaultValue="jan">
                        <SelectTrigger id="fiscal-year">
                          <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="jan">January</SelectItem>
                          <SelectItem value="feb">February</SelectItem>
                          <SelectItem value="mar">March</SelectItem>
                          <SelectItem value="apr">April</SelectItem>
                          <SelectItem value="may">May</SelectItem>
                          <SelectItem value="jun">June</SelectItem>
                          <SelectItem value="jul">July</SelectItem>
                          <SelectItem value="aug">August</SelectItem>
                          <SelectItem value="sep">September</SelectItem>
                          <SelectItem value="oct">October</SelectItem>
                          <SelectItem value="nov">November</SelectItem>
                          <SelectItem value="dec">December</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="currency">Default Currency</Label>
                      <Select defaultValue="usd">
                        <SelectTrigger id="currency">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="usd">USD - US Dollar</SelectItem>
                          <SelectItem value="eur">EUR - Euro</SelectItem>
                          <SelectItem value="gbp">GBP - British Pound</SelectItem>
                          <SelectItem value="jpy">JPY - Japanese Yen</SelectItem>
                          <SelectItem value="cad">CAD - Canadian Dollar</SelectItem>
                          <SelectItem value="aud">AUD - Australian Dollar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={handleResetSettings}>Reset</Button>
                    <Button onClick={handleSaveSettings}>Save Changes</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
              
              {/* Notification Settings */}
              <TabsContent value="notifications">
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                    <CardDescription>
                      Configure how and when you receive notifications
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Email Notifications</h3>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="workflow-notifications" className="text-base">Workflow Updates</Label>
                          <p className="text-sm text-gray-500">Receive notifications when workflows start, complete, or fail</p>
                        </div>
                        <Switch id="workflow-notifications" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="report-notifications" className="text-base">Report Generation</Label>
                          <p className="text-sm text-gray-500">Get notified when reports are generated or fail</p>
                        </div>
                        <Switch id="report-notifications" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="approval-notifications" className="text-base">Approval Requests</Label>
                          <p className="text-sm text-gray-500">Receive notifications for items requiring your approval</p>
                        </div>
                        <Switch id="approval-notifications" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="system-notifications" className="text-base">System Alerts</Label>
                          <p className="text-sm text-gray-500">Get notified about system updates and maintenance</p>
                        </div>
                        <Switch id="system-notifications" defaultChecked />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">In-App Notifications</h3>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="dashboard-notifications" className="text-base">Dashboard Alerts</Label>
                          <p className="text-sm text-gray-500">Show real-time notifications on your dashboard</p>
                        </div>
                        <Switch id="dashboard-notifications" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="toast-notifications" className="text-base">Toast Notifications</Label>
                          <p className="text-sm text-gray-500">Show pop-up notifications within the application</p>
                        </div>
                        <Switch id="toast-notifications" defaultChecked />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="notification-frequency">Notification Frequency</Label>
                      <Select defaultValue="real-time">
                        <SelectTrigger id="notification-frequency">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="real-time">Real-time</SelectItem>
                          <SelectItem value="hourly">Hourly digest</SelectItem>
                          <SelectItem value="daily">Daily digest</SelectItem>
                          <SelectItem value="weekly">Weekly digest</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={handleResetSettings}>Reset</Button>
                    <Button onClick={handleSaveSettings}>Save Changes</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
              
              {/* Security Settings */}
              <TabsContent value="security">
                <Card>
                  <CardHeader>
                    <CardTitle>Security Settings</CardTitle>
                    <CardDescription>
                      Manage your account security and authentication preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Password</h3>
                      
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input id="current-password" type="password" />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="new-password">New Password</Label>
                          <Input id="new-password" type="password" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirm-password">Confirm New Password</Label>
                          <Input id="confirm-password" type="password" />
                        </div>
                      </div>
                      
                      <Button className="mt-2">Update Password</Button>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Two-Factor Authentication</h3>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="enable-2fa" className="text-base">Enable Two-Factor Authentication</Label>
                          <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                        </div>
                        <Switch id="enable-2fa" />
                      </div>
                      
                      <Button variant="outline" className="w-full justify-between">
                        Configure Two-Factor Authentication
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Session Management</h3>
                      
                      <div className="space-y-2">
                        <Label htmlFor="session-timeout">Session Timeout</Label>
                        <Select defaultValue="30">
                          <SelectTrigger id="session-timeout">
                            <SelectValue placeholder="Select timeout" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="15">15 minutes</SelectItem>
                            <SelectItem value="30">30 minutes</SelectItem>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="120">2 hours</SelectItem>
                            <SelectItem value="240">4 hours</SelectItem>
                            <SelectItem value="480">8 hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Button variant="outline" className="w-full justify-between text-error hover:text-error">
                        Sign Out All Other Devices
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={handleResetSettings}>Reset</Button>
                    <Button onClick={handleSaveSettings}>Save Changes</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
              
              {/* Integrations */}
              <TabsContent value="integrations">
                <Card>
                  <CardHeader>
                    <CardTitle>External Integrations</CardTitle>
                    <CardDescription>
                      Connect FinSync with your other financial tools
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4 border-b pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-md bg-[#217346] flex items-center justify-center mr-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M21.17 3.25H2.83c-.46 0-.83.37-.83.82v15.85c0 .45.37.82.83.82h18.34c.46 0 .83-.37.83-.82V4.07c0-.45-.37-.82-.83-.82zM8.5 18.75h-5v-6h5v6zm0-7h-5v-6h5v6zm6.5 7h-5v-6h5v6zm0-7h-5v-6h5v6zm6.5 7h-5v-6h5v6zm0-7h-5v-6h5v6z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-lg font-medium">Microsoft Excel</h3>
                            <p className="text-sm text-gray-500">Import and export data from Excel spreadsheets</p>
                          </div>
                        </div>
                        <Switch id="excel-integration" defaultChecked />
                      </div>
                      <Button variant="outline" className="w-full justify-between">
                        Configure Excel Integration
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                    
                    <div className="space-y-4 border-b pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-md bg-[#F2C811] flex items-center justify-center mr-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M21 2H3c-.6 0-1 .4-1 1v18c0 .6.4 1 1 1h18c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-lg font-medium">Power BI</h3>
                            <p className="text-sm text-gray-500">Connect with Power BI for advanced data visualization</p>
                          </div>
                        </div>
                        <Switch id="powerbi-integration" />
                      </div>
                      <Button variant="outline" className="w-full justify-between">
                        Configure Power BI Integration
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                    
                    <div className="space-y-4 border-b pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-md bg-[#0078D4] flex items-center justify-center mr-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                              <path d="M11 7h2v6h-2zm0 8h2v2h-2z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-lg font-medium">SharePoint</h3>
                            <p className="text-sm text-gray-500">Store and share financial documents in SharePoint</p>
                          </div>
                        </div>
                        <Switch id="sharepoint-integration" />
                      </div>
                      <Button variant="outline" className="w-full justify-between">
                        Configure SharePoint Integration
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">API Access</h3>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="api-access" className="text-base">Enable API Access</Label>
                          <p className="text-sm text-gray-500">Allow programmatic access to your FinSync data</p>
                        </div>
                        <Switch id="api-access" />
                      </div>
                      <Button variant="outline" className="w-full justify-between" disabled>
                        Manage API Keys
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={handleResetSettings}>Reset</Button>
                    <Button onClick={handleSaveSettings}>Save Changes</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
              
              {/* Permissions */}
              <TabsContent value="permissions">
                <Card>
                  <CardHeader>
                    <CardTitle>User Permissions</CardTitle>
                    <CardDescription>
                      Manage roles and access control for team members
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Your Role</h3>
                      <div className="p-4 border rounded-lg bg-gray-50">
                        <div className="flex items-center">
                          <div className="bg-primary/10 p-2 rounded-md mr-3">
                            <Shield className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium">Admin</h4>
                            <p className="text-sm text-gray-500">Full access to all features and user management</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Team Members</h3>
                        <Button variant="outline" size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          Invite User
                        </Button>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="p-4 border rounded-lg flex items-center justify-between hover:bg-gray-50 transition-colors">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white mr-3">
                              SJ
                            </div>
                            <div>
                              <h4 className="font-medium">Sarah Johnson</h4>
                              <p className="text-sm text-gray-500">sarah.johnson@example.com</p>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <span className="mr-4 text-sm font-medium">Admin</span>
                            <Button variant="ghost" size="sm">Edit</Button>
                          </div>
                        </div>
                        
                        <div className="p-4 border rounded-lg flex items-center justify-between hover:bg-gray-50 transition-colors">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white mr-3">
                              MW
                            </div>
                            <div>
                              <h4 className="font-medium">Mark Wilson</h4>
                              <p className="text-sm text-gray-500">mark.wilson@example.com</p>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <span className="mr-4 text-sm font-medium">Finance Manager</span>
                            <Button variant="ghost" size="sm">Edit</Button>
                          </div>
                        </div>
                        
                        <div className="p-4 border rounded-lg flex items-center justify-between hover:bg-gray-50 transition-colors">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white mr-3">
                              TB
                            </div>
                            <div>
                              <h4 className="font-medium">Thomas Baker</h4>
                              <p className="text-sm text-gray-500">thomas.baker@example.com</p>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <span className="mr-4 text-sm font-medium">Analyst</span>
                            <Button variant="ghost" size="sm">Edit</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Role Definitions</h3>
                      
                      <div className="p-4 border rounded-lg space-y-4">
                        <div>
                          <h4 className="font-medium">Admin</h4>
                          <p className="text-sm text-gray-500">Full access to all features and user management</p>
                        </div>
                        <div>
                          <h4 className="font-medium">Finance Manager</h4>
                          <p className="text-sm text-gray-500">Access to automation templates and reporting tools with limited user management</p>
                        </div>
                        <div>
                          <h4 className="font-medium">Analyst</h4>
                          <p className="text-sm text-gray-500">View reports and dashboards, suggest workflow improvements</p>
                        </div>
                      </div>
                      
                      <Button variant="outline" className="w-full justify-between">
                        Configure Custom Roles
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={handleResetSettings}>Reset</Button>
                    <Button onClick={handleSaveSettings}>Save Changes</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
