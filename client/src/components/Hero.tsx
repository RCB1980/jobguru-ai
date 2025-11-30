import "@/i18n/config";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sparkles, TrendingUp, FileText, Brain, MessageSquare, Headphones, Briefcase } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

const features = [
  {
    id: "gap-analysis",
    icon: Brain,
    titleKey: "home.features.gapAnalysis.title",
    descriptionKey: "home.features.gapAnalysis.description",
    detailsKey: "home.features.gapAnalysis.details",
    color: "from-violet-600 to-purple-500"
  },
  {
    id: "interview",
    icon: MessageSquare,
    titleKey: "home.features.interviewSimulation.title",
    descriptionKey: "home.features.interviewSimulation.description",
    detailsKey: "home.features.interviewSimulation.details",
    color: "from-sky-500 to-blue-500"
  },
  {
    id: "copilot",
    icon: Headphones,
    titleKey: "home.features.realtimeCopilot.title",
    descriptionKey: "home.features.realtimeCopilot.description",
    detailsKey: "home.features.realtimeCopilot.details",
    color: "from-pink-500 to-rose-500"
  },
  {
    id: "jobs",
    icon: Briefcase,
    titleKey: "home.features.jobs.title",
    descriptionKey: "home.features.jobs.description",
    detailsKey: "home.features.jobs.details",
    color: "from-emerald-500 to-teal-500"
  }
];

export function Hero() {
  const { t } = useTranslation();
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      setLocation('/dashboard');
    } else {
      const checkoutSection = document.getElementById('checkout-section');
      if (checkoutSection) {
        checkoutSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };
  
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
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full header-action-gradient"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span className="text-sm font-medium text-white">Powered by Artificial Intelligence</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-wide"
          >
            <span className="text-black dark:text-white">{t('home.heading.land')} </span>
            <span className="text-sky-500 dark:text-sky-400">{t('home.heading.yourDreamJob')} </span>
            <span className="bg-gradient-to-r from-violet-600 via-purple-500 to-purple-400 bg-clip-text text-transparent">
              {t('home.heading.faster')}
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="text-lg sm:text-xl text-black dark:text-white max-w-2xl mx-auto font-medium tracking-wide"
          >
            {t('home.subtitle')}
          </motion.p>

          {/* Feature Highlights */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex flex-wrap justify-center gap-6 pt-4"
          >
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
          </motion.div>

          {/* CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-8"
          >
            <Button
              size="lg"
              onClick={handleGetStarted}
              data-testid="button-get-started"
              className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white text-lg px-16 py-4 h-auto"
            >
              <TrendingUp className="w-5 h-5 mr-2" />
              {isAuthenticated ? t('home.accessDashboard') : t('home.getStarted')}
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="grid grid-cols-3 gap-8 max-w-2xl mx-auto pt-16"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="space-y-1"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                95%
              </div>
              <div className="text-sm text-muted-foreground">{t('home.stats.aiAccuracy')}</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="space-y-1"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-accent to-chart-3 bg-clip-text text-transparent">
                24/7
              </div>
              <div className="text-sm text-muted-foreground">{t('home.stats.available')}</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="space-y-1"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-chart-3 to-primary bg-clip-text text-transparent">
                &lt;5s
              </div>
              <div className="text-sm text-muted-foreground">{t('home.stats.response')}</div>
            </motion.div>
          </motion.div>

          {/* Feature Cards Section */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="pt-20 max-w-6xl mx-auto"
          >
            {/* Section Title */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-10"
            >
              <h2 className="text-2xl sm:text-3xl font-black tracking-wide mb-3">
                <span className="bg-gradient-to-r from-violet-600 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  {t('home.features.sectionTitle')}
                </span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t('home.features.sectionSubtitle')}
              </p>
            </motion.div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.button
                    key={feature.id}
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ 
                      duration: 0.5, 
                      delay: index * 0.1,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                    whileHover={{ 
                      y: -8,
                      transition: { duration: 0.2 }
                    }}
                    onClick={() => setSelectedFeature(feature.id)}
                    data-testid={`card-feature-${feature.id}`}
                    className="group relative p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border hover-elevate active-elevate-2 text-center transition-all duration-300 flex flex-col items-center"
                  >
                    {/* Icon Container - Fixed Height */}
                    <div className="h-14 flex items-center justify-center mb-4">
                      <motion.div 
                        className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color}`}
                        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                        transition={{ duration: 0.4 }}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </motion.div>
                    </div>
                    <h3 className="text-sm font-bold text-foreground mb-2 whitespace-nowrap">
                      {t(feature.titleKey)}
                    </h3>
                    <p className="text-sm text-muted-foreground flex-1">
                      {t(feature.descriptionKey)}
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex px-3 py-1.5 text-xs font-medium text-white rounded-lg header-action-gradient whitespace-nowrap">
                        {t('home.features.clickToLearn')}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Feature Detail Dialogs */}
      {features.map((feature) => {
        const Icon = feature.icon;
        return (
          <Dialog 
            key={feature.id} 
            open={selectedFeature === feature.id} 
            onOpenChange={(open) => !open && setSelectedFeature(null)}
          >
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} w-fit mb-2`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <DialogTitle className="text-xl font-bold">
                  {t(feature.titleKey)}
                </DialogTitle>
                <DialogDescription className="text-base pt-2">
                  {t(feature.detailsKey)}
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        );
      })}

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
