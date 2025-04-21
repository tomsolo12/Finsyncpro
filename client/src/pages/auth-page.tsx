import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

// Simplified auth page that doesn't use the auth provider for testing
export default function AuthPage() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  // Temporarily redirect immediately to dashboard for testing
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Auth form column */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-center text-primary mb-6">
              FinSync
            </div>
            <Tabs
              defaultValue="login"
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as "login" | "register")}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="username" className="text-sm font-medium">Username</label>
                    <Input id="username" placeholder="Enter your username" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium">Password</label>
                    <Input id="password" type="password" placeholder="Enter your password" />
                  </div>
                  <Button type="submit" className="w-full">
                    Login
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="reg-username" className="text-sm font-medium">Username</label>
                    <Input id="reg-username" placeholder="Choose a username" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="reg-password" className="text-sm font-medium">Password</label>
                    <Input id="reg-password" type="password" placeholder="Create a password" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="confirm-password" className="text-sm font-medium">Confirm Password</label>
                    <Input id="confirm-password" type="password" placeholder="Confirm your password" />
                  </div>
                  <Button type="submit" className="w-full">
                    Create Account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Hero section column */}
      <div className="w-full md:w-1/2 bg-primary p-6 flex items-center justify-center">
        <Card className="bg-primary text-white border-none shadow-none max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 mr-4 rounded-lg bg-white text-primary flex items-center justify-center font-semibold text-xl">
                FS
              </div>
              <h1 className="text-3xl font-bold">
                Fin<span className="font-normal">Sync</span>
              </h1>
            </div>

            <h2 className="text-2xl font-semibold mb-4">
              Financial Operations Automation
            </h2>

            <p className="mb-6 text-gray-100">
              FinSync streamlines and automates financial operations for mid-sized businesses,
              enhancing efficiency and accuracy in financial reporting and compliance.
            </p>

            <div className="space-y-4">
              <div className="flex items-start">
                <div className="bg-accent/20 p-2 rounded-md mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Automated Workflows</h3>
                  <p className="text-sm text-gray-200">Create and manage financial workflows with our drag-and-drop builder</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-accent/20 p-2 rounded-md mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Financial Reporting</h3>
                  <p className="text-sm text-gray-200">Generate custom reports with real-time financial insights</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-accent/20 p-2 rounded-md mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Pre-built Templates</h3>
                  <p className="text-sm text-gray-200">Start fast with industry-standard financial operation templates</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-accent/20 p-2 rounded-md mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Third-party Integrations</h3>
                  <p className="text-sm text-gray-200">Seamlessly connect with Excel, Power BI, and SharePoint</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
