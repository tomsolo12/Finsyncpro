import { Switch, Route } from "wouter";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Templates from "@/pages/templates";
import Workflows from "@/pages/workflows";
import WorkflowBuilder from "@/pages/workflow-builder";
import DataManagement from "@/pages/data-management";
import Reports from "@/pages/reports";
import Integrations from "@/pages/integrations";
import Setup from "@/pages/setup";
import AuditTrail from "@/pages/audit-trail";
import Settings from "@/pages/settings";
import AuthPage from "@/pages/auth-page";
import { ProtectedRoute } from "@/lib/protected-route";
import { AuthProvider } from "@/hooks/use-auth";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/templates" component={Templates} />
      <ProtectedRoute path="/workflows" component={Workflows} />
      <ProtectedRoute path="/workflow-builder/:id?" component={WorkflowBuilder} />
      <ProtectedRoute path="/data-management" component={DataManagement} />
      <ProtectedRoute path="/reports" component={Reports} />
      <ProtectedRoute path="/integrations" component={Integrations} />
      <ProtectedRoute path="/setup" component={Setup} />
      <ProtectedRoute path="/audit-trail" component={AuditTrail} />
      <ProtectedRoute path="/settings" component={Settings} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <TooltipProvider>
      {/* Adding AuthProvider here to ensure it's available */}
      <AuthProvider>
        <Router />
      </AuthProvider>
    </TooltipProvider>
  );
}

export default App;
