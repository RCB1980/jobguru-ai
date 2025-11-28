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
import { Brain, MessageSquare, Lightbulb, History, Briefcase, FileText, ArrowLeft, Grid3X3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import type { GapAnalysisResponse } from "@shared/schema";

type FeatureType = 'create-cv' | 'gap-analysis' | 'jobs' | 'interview' | 'copilot' | 'history' | null;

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
  const [mobileActiveFeature, setMobileActiveFeature] = useState<FeatureType>(null);
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  // Scroll to top when dashboard loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Scroll to top when selecting a feature on mobile
  useEffect(() => {
    if (mobileActiveFeature) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [mobileActiveFeature]);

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

  const handleMobileFeatureSelect = (feature: FeatureType) => {
    setMobileActiveFeature(feature);
  }

  const handleBackToMenu = () => {
    setMobileActiveFeature(null);
  }

  // Feature configuration
  const features = [
    {
      id: 'create-cv' as const,
      icon: FileText,
      label: t('navigation.createCV'),
      bgColor: 'bg-gradient-to-br from-purple-500 to-pink-500',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    {
      id: 'gap-analysis' as const,
      icon: Brain,
      label: t('navigation.gapAnalysis'),
      bgColor: 'bg-gradient-to-br from-violet-500 to-purple-600',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    {
      id: 'jobs' as const,
      icon: Briefcase,
      label: t('navigation.jobs'),
      bgColor: 'bg-gradient-to-br from-emerald-500 to-teal-500',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    {
      id: 'interview' as const,
      icon: MessageSquare,
      label: t('navigation.interviewSimulation'),
      bgColor: 'bg-gradient-to-br from-sky-500 to-blue-500',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    {
      id: 'copilot' as const,
      icon: Lightbulb,
      label: t('navigation.realtimeCopilot'),
      bgColor: 'bg-gradient-to-br from-pink-500 to-rose-500',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    {
      id: 'history' as const,
      icon: History,
      label: t('navigation.history'),
      bgColor: 'bg-gradient-to-br from-gray-600 to-slate-700',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
  ];

  // Render mobile feature content
  const renderMobileFeatureContent = () => {
    switch (mobileActiveFeature) {
      case 'create-cv':
        return <CVCreator />;
      case 'gap-analysis':
        return <GapAnalysis onAnalysisComplete={handleGapAnalysisComplete} />;
      case 'jobs':
        return <JobSuggestions gapAnalysisId={lastGapAnalysis?.id} initialTargetRole={lastGapAnalysis?.targetRole} />;
      case 'interview':
        return <InterviewSimulator />;
      case 'copilot':
        return <RealtimeCopilot />;
      case 'history':
        return <HistoryView />;
      default:
        return null;
    }
  };

  // Get current feature info for header
  const currentFeature = features.find(f => f.id === mobileActiveFeature);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Layout */}
      {isMobile && (
        <div className="md:hidden">
          {/* Mobile Menu - Show only buttons */}
          {!mobileActiveFeature && (
            <main className="container mx-auto px-4 py-6">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  JOBGURU AI
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {t('hero.subtitle')}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {features.map((feature, index) => {
                  const IconComponent = feature.icon;
                  return (
                    <button
                      key={feature.id}
                      onClick={() => handleMobileFeatureSelect(feature.id)}
                      className={`${feature.bgColor} ${feature.textColor} p-6 rounded-2xl shadow-lg transform transition-all duration-300 hover:scale-105 active:scale-95 hover:shadow-xl flex flex-col items-center justify-center gap-3 min-h-[140px] animate-in fade-in slide-in-from-bottom-4`}
                      style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
                      data-testid={`mobile-feature-${feature.id}`}
                    >
                      <div className={`${feature.iconBg} w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-sm`}>
                        <IconComponent className="w-7 h-7" />
                      </div>
                      <span className="text-sm font-semibold text-center leading-tight">
                        {feature.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </main>
          )}

          {/* Mobile Feature Content */}
          {mobileActiveFeature && (
            <div className="min-h-screen">
              {/* Header with back button */}
              <div className={`${currentFeature?.bgColor} px-4 py-4 sticky top-0 z-50 shadow-md`}>
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleBackToMenu}
                    className="text-white hover:bg-white/20 rounded-full"
                    data-testid="mobile-back-to-menu"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <div className="flex items-center gap-2">
                    {currentFeature && <currentFeature.icon className="w-5 h-5 text-white" />}
                    <span className="text-white font-semibold">
                      {currentFeature?.label}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleBackToMenu}
                    className="text-white hover:bg-white/20 rounded-full ml-auto"
                    data-testid="mobile-menu-button"
                  >
                    <Grid3X3 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
              
              {/* Content */}
              <main className="container mx-auto px-4 py-6">
                {renderMobileFeatureContent()}
              </main>
            </div>
          )}
        </div>
      )}

      {/* Desktop Layout */}
      {!isMobile && (
        <main className="hidden md:block container mx-auto px-4 py-8">
          <Tabs defaultValue="create-cv" className="space-y-8">
            <TabsList className="flex w-full max-w-5xl mx-auto h-auto p-2 bg-card/80 backdrop-blur-sm rounded-xl border border-border shadow-sm gap-2">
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
      )}
    </div>
  );
}
