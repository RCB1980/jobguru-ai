import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Sparkles, TrendingUp, MessageSquare, Lightbulb } from "lucide-react";
import { SiLinkedin } from "react-icons/si";
import { useTranslation } from "react-i18next";

export default function Landing() {
  const { t, i18n } = useTranslation();

  console.log('[Landing.tsx] Current language:', i18n.language);
  console.log('[Landing.tsx] t("home.getStarted"):', t('home.getStarted'));
  console.log('[Landing.tsx] t("home.subtitle"):', t('home.subtitle'));
  console.log('[Landing.tsx] i18n resources:', Object.keys(i18n.store.data));

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Language Switcher */}
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/20 to-chart-3/20 opacity-30" />
        
        <div className="relative container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">{t('landing.poweredByAI')}</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-accent to-chart-3 bg-clip-text text-transparent leading-tight">
              {t('auth.loginTitle')}
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              {t('home.subtitle')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-lg px-8 py-6"
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {t('home.getStarted')}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 border-2"
                onClick={() => window.location.href = '/api/auth/linkedin'}
                data-testid="button-login-linkedin"
              >
                <SiLinkedin className="w-5 h-5 mr-2 text-[#0A66C2]" />
                {t('auth.loginWithLinkedIn')}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {t('landing.linkedInDisclaimer')}
            </p>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="p-8 rounded-lg border border-primary/20 bg-card hover-elevate">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">{t('home.features.gapAnalysis.title')}</h3>
            <p className="text-muted-foreground">
              {t('home.features.gapAnalysis.description')}
            </p>
          </div>

          <div className="p-8 rounded-lg border border-accent/20 bg-card hover-elevate">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-xl font-semibold mb-2">{t('home.features.interviewSimulation.title')}</h3>
            <p className="text-muted-foreground">
              {t('home.features.interviewSimulation.description')}
            </p>
          </div>

          <div className="p-8 rounded-lg border border-chart-3/20 bg-card hover-elevate">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-chart-3/20 to-chart-3/10 flex items-center justify-center mb-4">
              <Lightbulb className="w-6 h-6 text-chart-3" />
            </div>
            <h3 className="text-xl font-semibold mb-2">{t('home.features.realtimeCopilot.title')}</h3>
            <p className="text-muted-foreground">
              {t('home.features.realtimeCopilot.description')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
