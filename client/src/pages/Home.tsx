import "@/i18n/config";
import { useState, useEffect } from "react";
import { Hero } from "@/components/Hero";
import { GapAnalysis } from "@/components/GapAnalysis";
import { InterviewSimulator } from "@/components/InterviewSimulator";
import { RealtimeCopilot } from "@/components/RealtimeCopilot";
import { HistoryView } from "@/components/HistoryView";
import { CVCreator } from "@/components/CVCreator";
import JobSuggestions from "@/components/JobSuggestions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, MessageSquare, Lightbulb, History, Briefcase, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import type { GapAnalysisResponse } from "@shared/schema";

export default function Home() {
  const [lastGapAnalysis, setLastGapAnalysis] = useState<GapAnalysisResponse | null>(null);
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  const handleGapAnalysisComplete = (result: GapAnalysisResponse) => {
    setLastGapAnalysis(result);
  };

  return (
    <>
      <Hero onGetStarted={() => setLocation("/dashboard")} />
    </>
  );
}

export function Dashboard() {
  const [lastGapAnalysis, setLastGapAnalysis] = useState<GapAnalysisResponse | null>(null);
  const { t } = useTranslation();

  // Check if coming from CV Creator
  useEffect(() => {
    const shouldAnalyze = sessionStorage.getItem('shouldAnalyzeCV');
    if (shouldAnalyze === 'true') {
      sessionStorage.removeItem('shouldAnalyzeCV');
    }
  }, []);

  const handleGapAnalysisComplete = (result: GapAnalysisResponse) => {
    setLastGapAnalysis(result);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="create-cv" className="space-y-8">
          <TabsList className="flex w-full max-w-5xl mx-auto h-auto p-1 bg-muted/50 backdrop-blur gap-1">
            <TabsTrigger 
              value="create-cv" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 border border-border/50 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple/10 data-[state=active]:to-pink/10 data-[state=active]:border-purple-500/50"
              data-testid="tab-create-cv"
            >
              <FileText className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.createCV')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="gap-analysis" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 border border-border/50 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/10 data-[state=active]:to-accent/10 data-[state=active]:border-primary/50"
              data-testid="tab-gap-analysis"
            >
              <Brain className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.gapAnalysis')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="jobs" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 border border-border/50 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-accent/10 data-[state=active]:to-primary/10 data-[state=active]:border-accent/50"
              data-testid="tab-jobs"
            >
              <Briefcase className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.jobs')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="interview" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 border border-border/50 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-accent/10 data-[state=active]:to-chart-3/10 data-[state=active]:border-sky-500/50"
              data-testid="tab-interview"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.interviewSimulation')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="copilot" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 border border-border/50 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-3/10 data-[state=active]:to-primary/10 data-[state=active]:border-pink-500/50"
              data-testid="tab-copilot"
            >
              <Lightbulb className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.realtimeCopilot')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="w-12 flex items-center justify-center py-3 border border-border/50 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/10 data-[state=active]:to-chart-3/10 data-[state=active]:border-primary/50"
              data-testid="tab-history"
              title={t('navigation.history')}
            >
              <History className="w-5 h-5" />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create-cv" className="mt-8">
            <CVCreator />
          </TabsContent>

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
