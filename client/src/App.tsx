import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import HealthAnalysisApp from "@/components/HealthAnalysisApp";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "./lib/auth-context";
import { WaitlistUI } from "@/components/waitlist";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HealthAnalysisApp} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <WaitlistUI />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
