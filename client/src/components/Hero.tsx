import "@/i18n/config";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, Brain, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";

export function Hero({ onGetStarted }: { onGetStarted: () => void }) {
  const { t } = useTranslation();
  
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/20 to-chart-3/20 animate-gradient-shift" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-background/50 to-background" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/30 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/30 rounded-full blur-3xl animate-pulse delay-700" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full header-action-gradient">
            <Sparkles className="w-4 h-4 text-white" />
            <span className="text-sm font-medium text-white">Powered by Artificial Intelligence</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-wide">
            <span className="text-black dark:text-white">Land </span>
            <span className="text-sky-500 dark:text-sky-400">Your Dream Job </span>
            <span className="bg-gradient-to-r from-violet-600 via-purple-500 to-purple-400 bg-clip-text text-transparent">
              Faster
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-black dark:text-white max-w-2xl mx-auto font-medium tracking-wide">
            {t('home.subtitle')}
          </p>

          {/* Feature Highlights */}
          <div className="flex flex-wrap justify-center gap-6 pt-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-foreground/80">{t('navigation.gapAnalysis')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span className="text-foreground/80">{t('navigation.interviewSimulation')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-chart-3" />
              <span className="text-foreground/80">{t('navigation.realtimeCopilot')}</span>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              size="lg"
              onClick={onGetStarted}
              data-testid="button-get-started"
              className="header-action-gradient text-white text-lg px-8 py-6 h-auto"
            >
              <TrendingUp className="w-5 h-5 mr-2" />
              {t('home.getStarted')}
            </Button>
            <Link href="/create-cv">
              <Button
                size="lg"
                data-testid="button-create-cv"
                className="header-action-gradient text-white text-lg px-8 py-6 h-auto"
              >
                <FileText className="w-5 h-5 mr-2" />
                {t('home.createCV')}
              </Button>
            </Link>
            <Button
              size="lg"
              data-testid="button-learn-more"
              className="header-action-gradient text-white text-lg px-8 py-6 h-auto"
            >
              <Brain className="w-5 h-5 mr-2" />
              {t('home.learnMore')}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto pt-16">
            <div className="space-y-1">
              <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                95%
              </div>
              <div className="text-sm text-muted-foreground">{t('home.stats.aiAccuracy')}</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold bg-gradient-to-r from-accent to-chart-3 bg-clip-text text-transparent">
                24/7
              </div>
              <div className="text-sm text-muted-foreground">{t('home.stats.available')}</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold bg-gradient-to-r from-chart-3 to-primary bg-clip-text text-transparent">
                &lt;5s
              </div>
              <div className="text-sm text-muted-foreground">{t('home.stats.response')}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes gradient-shift {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        .animate-gradient-shift {
          animation: gradient-shift 8s ease-in-out infinite;
        }
        .delay-700 {
          animation-delay: 700ms;
        }
      `}</style>
    </div>
  );
}
