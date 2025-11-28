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

  const handleGetStarted = () => {
    setLocation("/dashboard");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Hero onGetStarted={handleGetStarted} />
    </>
  );
}

export function Dashboard() {
  const [lastGapAnalysis, setLastGapAnalysis] = useState<GapAnalysisResponse | null>(null);
  const { t } = useTranslation();

  // Scroll to top when dashboard loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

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
          {/* Mobile Layout - Grid 2x3 */}
          <TabsList className="md:hidden grid grid-cols-2 w-full max-w-sm mx-auto h-auto p-2 bg-card/80 backdrop-blur-sm rounded-xl border border-border shadow-sm gap-2">
            <TabsTrigger 
              value="create-cv" 
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] data-[state=active]:bg-gradient-to-br data-[state=active]:from-purple-100 data-[state=active]:to-pink-100 dark:data-[state=active]:from-purple-900/40 dark:data-[state=active]:to-pink-900/40 data-[state=active]:border-purple-500 data-[state=active]:shadow-lg"
              data-testid="tab-create-cv-mobile"
            >
              <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{t('navigation.createCV')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="gap-analysis" 
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] data-[state=active]:bg-gradient-to-br data-[state=active]:from-violet-100 data-[state=active]:to-purple-100 dark:data-[state=active]:from-violet-900/40 dark:data-[state=active]:to-purple-900/40 data-[state=active]:border-violet-500 data-[state=active]:shadow-lg"
              data-testid="tab-gap-analysis-mobile"
            >
              <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center">
                <Brain className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{t('navigation.gapAnalysis')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="jobs" 
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] data-[state=active]:bg-gradient-to-br data-[state=active]:from-emerald-100 data-[state=active]:to-teal-100 dark:data-[state=active]:from-emerald-900/40 dark:data-[state=active]:to-teal-900/40 data-[state=active]:border-emerald-500 data-[state=active]:shadow-lg"
              data-testid="tab-jobs-mobile"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{t('navigation.jobs')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="interview" 
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] data-[state=active]:bg-gradient-to-br data-[state=active]:from-sky-100 data-[state=active]:to-blue-100 dark:data-[state=active]:from-sky-900/40 dark:data-[state=active]:to-blue-900/40 data-[state=active]:border-sky-500 data-[state=active]:shadow-lg"
              data-testid="tab-interview-mobile"
            >
              <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{t('navigation.interviewSimulation')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="copilot" 
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/30 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] data-[state=active]:bg-gradient-to-br data-[state=active]:from-pink-100 data-[state=active]:to-rose-100 dark:data-[state=active]:from-pink-900/40 dark:data-[state=active]:to-rose-900/40 data-[state=active]:border-pink-500 data-[state=active]:shadow-lg"
              data-testid="tab-copilot-mobile"
            >
              <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-900/50 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-pink-600 dark:text-pink-400" />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{t('navigation.realtimeCopilot')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] data-[state=active]:bg-gradient-to-br data-[state=active]:from-gray-100 data-[state=active]:to-slate-100 dark:data-[state=active]:from-gray-800/60 dark:data-[state=active]:to-slate-800/60 data-[state=active]:border-gray-500 data-[state=active]:shadow-lg"
              data-testid="tab-history-mobile"
            >
              <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <History className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </div>
              <span className="text-xs font-medium text-center leading-tight">{t('navigation.history')}</span>
            </TabsTrigger>
          </TabsList>

          {/* Desktop Layout - Horizontal */}
          <TabsList className="hidden md:flex w-full max-w-5xl mx-auto h-auto p-2 bg-card/80 backdrop-blur-sm rounded-xl border border-border shadow-sm gap-2">
            <TabsTrigger 
              value="create-cv" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:shadow-md hover:-translate-y-0.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-100 data-[state=active]:to-pink-100 dark:data-[state=active]:from-purple-900/40 dark:data-[state=active]:to-pink-900/40 data-[state=active]:border-purple-500 data-[state=active]:shadow-md"
              data-testid="tab-create-cv"
            >
              <FileText className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.createCV')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="gap-analysis" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 hover:shadow-md hover:-translate-y-0.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-100 data-[state=active]:to-purple-100 dark:data-[state=active]:from-violet-900/40 dark:data-[state=active]:to-purple-900/40 data-[state=active]:border-violet-500 data-[state=active]:shadow-md"
              data-testid="tab-gap-analysis"
            >
              <Brain className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.gapAnalysis')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="jobs" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:shadow-md hover:-translate-y-0.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-100 data-[state=active]:to-teal-100 dark:data-[state=active]:from-emerald-900/40 dark:data-[state=active]:to-teal-900/40 data-[state=active]:border-emerald-500 data-[state=active]:shadow-md"
              data-testid="tab-jobs"
            >
              <Briefcase className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.jobs')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="interview" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 hover:shadow-md hover:-translate-y-0.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-sky-100 data-[state=active]:to-blue-100 dark:data-[state=active]:from-sky-900/40 dark:data-[state=active]:to-blue-900/40 data-[state=active]:border-sky-500 data-[state=active]:shadow-md"
              data-testid="tab-interview"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.interviewSimulation')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="copilot" 
              className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/30 hover:shadow-md hover:-translate-y-0.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-100 data-[state=active]:to-rose-100 dark:data-[state=active]:from-pink-900/40 dark:data-[state=active]:to-rose-900/40 data-[state=active]:border-pink-500 data-[state=active]:shadow-md"
              data-testid="tab-copilot"
            >
              <Lightbulb className="w-5 h-5" />
              <span className="text-xs sm:text-sm whitespace-nowrap">{t('navigation.realtimeCopilot')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="w-12 flex items-center justify-center py-3 bg-background/50 border-2 border-border rounded-lg shadow-sm transition-all duration-300 hover:border-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:shadow-md hover:-translate-y-0.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-gray-100 data-[state=active]:to-slate-100 dark:data-[state=active]:from-gray-800/60 dark:data-[state=active]:to-slate-800/60 data-[state=active]:border-gray-500 data-[state=active]:shadow-md"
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
