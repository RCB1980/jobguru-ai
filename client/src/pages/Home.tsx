import "@/i18n/config";
import { useState, useEffect } from "react";
import { Hero } from "@/components/Hero";
import { GapAnalysis } from "@/components/GapAnalysis";
import { InterviewSimulator } from "@/components/InterviewSimulator";
import { RealtimeCopilot } from "@/components/RealtimeCopilot";
import { HistoryView } from "@/components/HistoryView";
import JobSuggestions from "@/components/JobSuggestions";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Brain, MessageSquare, Lightbulb, LogOut, History, Briefcase } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import type { GapAnalysisResponse } from "@shared/schema";

export default function Home() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [lastGapAnalysis, setLastGapAnalysis] = useState<GapAnalysisResponse | null>(null);
  const { user } = useAuth();
  const { t } = useTranslation();

  // Check if coming from CV Creator
  useEffect(() => {
    const shouldAnalyze = sessionStorage.getItem('shouldAnalyzeCV');
    if (shouldAnalyze === 'true') {
      setShowDashboard(true);
    }
  }, []);

  const handleGapAnalysisComplete = (result: GapAnalysisResponse) => {
    setLastGapAnalysis(result);
  };

  if (!showDashboard) {
    return (
      <>
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
        <Hero onGetStarted={() => setShowDashboard(true)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowDashboard(false)}
              data-testid="button-back-home"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {t('auth.loginTitle')}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <span className="text-sm text-muted-foreground hidden sm:inline" data-testid="text-user-name">
                {user.firstName || user.email}
              </span>
            )}
            <LanguageSwitcher />
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t('common.logout')}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="gap-analysis" className="space-y-8">
          <TabsList className="grid w-full max-w-5xl mx-auto grid-cols-2 sm:grid-cols-3 md:grid-cols-5 h-auto p-1 bg-muted/50 backdrop-blur">
            <TabsTrigger 
              value="gap-analysis" 
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/10 data-[state=active]:to-accent/10"
              data-testid="tab-gap-analysis"
            >
              <Brain className="w-5 h-5" />
              <span className="text-xs sm:text-sm">{t('navigation.gapAnalysis')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="jobs" 
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-accent/10 data-[state=active]:to-primary/10"
              data-testid="tab-jobs"
            >
              <Briefcase className="w-5 h-5" />
              <span className="text-xs sm:text-sm">{t('navigation.jobs')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="interview" 
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-accent/10 data-[state=active]:to-chart-3/10"
              data-testid="tab-interview"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-xs sm:text-sm">{t('navigation.interviewSimulation')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="copilot" 
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-3/10 data-[state=active]:to-primary/10"
              data-testid="tab-copilot"
            >
              <Lightbulb className="w-5 h-5" />
              <span className="text-xs sm:text-sm">{t('navigation.realtimeCopilot')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/10 data-[state=active]:to-chart-3/10"
              data-testid="tab-history"
            >
              <History className="w-5 h-5" />
              <span className="text-xs sm:text-sm">{t('navigation.history')}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gap-analysis" className="mt-8">
            <GapAnalysis onAnalysisComplete={handleGapAnalysisComplete} />
          </TabsContent>

          <TabsContent value="jobs" className="mt-8">
            <JobSuggestions 
              gapAnalysisId={lastGapAnalysis?.id}
              initialTargetRole={lastGapAnalysis?.targetRole}
            />
          </TabsContent>

          <TabsContent value="interview" className="mt-8">
            <InterviewSimulator />
          </TabsContent>

          <TabsContent value="copilot" className="mt-8">
            <RealtimeCopilot />
          </TabsContent>

          <TabsContent value="history" className="mt-8">
            <HistoryView />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
