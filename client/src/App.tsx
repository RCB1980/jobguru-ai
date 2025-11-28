import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { BackButton } from "@/components/BackButton";
import { PageTransition } from "@/components/PageTransition";
import Home, { Dashboard } from "@/pages/Home";
import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import NotFound from "@/pages/not-found";
import { CVCreator } from "@/components/CVCreator";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [location] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verified') === 'true') {
      toast({
        title: t('auth.loginSuccess'),
        description: t('auth.welcomeBack'),
      });
      window.history.replaceState({}, '', '/');
    } else if (params.get('error') === 'invalid_token') {
      toast({
        variant: 'destructive',
        title: t('auth.error'),
        description: 'Link de verificação inválido ou expirado.',
      });
      window.history.replaceState({}, '', '/');
    } else if (params.get('error') === 'token_expired') {
      toast({
        variant: 'destructive',
        title: t('auth.error'),
        description: 'Link de verificação expirado. Solicite um novo.',
      });
      window.history.replaceState({}, '', '/');
    }
  }, [location, toast, t]);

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

  return (
    <PageTransition>
      <Switch>
        <Route path="/auth">
          {isAuthenticated ? <Home /> : <Auth />}
        </Route>
        <Route path="/dashboard">
          {isAuthenticated ? <Dashboard /> : <Auth />}
        </Route>
        <Route path="/create-cv">
          {isAuthenticated ? <CVCreator /> : <Auth />}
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
