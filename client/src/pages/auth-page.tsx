import { useLocation } from "wouter";
import { AuthForms } from "@/components/auth/auth-forms";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function AuthPage() {
  const [, navigate] = useLocation();
  const { user, isLoading } = useAuth();

  // Redirect if the user is already authenticated
  useEffect(() => {
    if (user && !isLoading) {
      navigate("/dashboard");
    }
  }, [user, isLoading, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Auth form column */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <AuthForms />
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
