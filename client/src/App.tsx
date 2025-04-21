import { Switch, Route } from "wouter";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Templates from "@/pages/templates";
import Workflows from "@/pages/workflows";
import Reports from "@/pages/reports";
import AuditTrail from "@/pages/audit-trail";
import Settings from "@/pages/settings";
import AuthPage from "@/pages/auth-page";
// We'll temporarily use simple Route for debugging
// import { ProtectedRoute } from "@/lib/protected-route";

function Router() {
  return (
    <Switch>
      {/* Start with basic routing for debugging */}
      <Route path="/" component={AuthPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/templates" component={Templates} />
      <Route path="/workflows" component={Workflows} />
      <Route path="/reports" component={Reports} />
      <Route path="/audit-trail" component={AuditTrail} />
      <Route path="/settings" component={Settings} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <TooltipProvider>
      <Router />
    </TooltipProvider>
  );
}

export default App;
