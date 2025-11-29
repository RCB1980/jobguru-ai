import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header";
import { BackButton } from "@/components/BackButton";
import { PageTransition } from "@/components/PageTransition";
import Home, { Dashboard } from "@/pages/Home";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import NotFound from "@/pages/not-found";
import { CVCreator } from "@/components/CVCreator";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  // Render appropriate routes based on auth state
  return (
    <PageTransition>
      <Switch>
        <Route path="/login">
          {isAuthenticated ? <Dashboard /> : <Login />}
        </Route>
        <Route path="/register">
          {isAuthenticated ? <Dashboard /> : <Register />}
        </Route>
        <Route path="/dashboard">
          {isAuthenticated ? <Dashboard /> : <Landing />}
        </Route>
        <Route path="/create-cv">
          {isAuthenticated ? <CVCreator /> : <Landing />}
        </Route>
        <Route path="/">
          {isAuthenticated ? <Home /> : <Landing />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </PageTransition>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Header />
        <BackButton />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
