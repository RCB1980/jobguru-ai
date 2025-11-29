import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Check, 
  Sparkles, 
  Shield, 
  FileText, 
  Brain, 
  MessageSquare, 
  Headphones, 
  Briefcase,
  Star,
  Zap,
  Crown,
  TrendingUp,
  Award,
  Clock
} from "lucide-react";
import { useTranslation } from "react-i18next";

const planFeatures = [
  { titleKey: "checkout.features.cvCreator" },
  { titleKey: "checkout.features.gapAnalysis" },
  { titleKey: "checkout.features.interviewSim" },
  { titleKey: "checkout.features.copilot" },
  { titleKey: "checkout.features.jobSearch" },
  { titleKey: "checkout.features.support" },
  { titleKey: "checkout.features.careerRoadmap" },
  { titleKey: "checkout.features.unlimitedAnalysis" },
  { titleKey: "checkout.features.exportFormats" }
];

export function PricingCheckout() {
  const { t } = useTranslation();

  const handleSubscribe = (plan: 'monthly' | 'annual') => {
    console.log(`Subscribe to ${plan} plan`);
  };

  return (
    <div id="checkout-section" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-accent/10" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl" />
      
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/20 to-orange-500/20 mb-6">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">{t('checkout.guarantee')}</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-wide mb-4">
            <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent">
              {t('checkout.sectionTitle')}
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('checkout.sectionSubtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex"
          >
            <Card className="relative w-full border-2 border-border hover:border-purple-400/50 transition-all duration-300 hover-elevate flex flex-col" data-testid="card-pricing-monthly">
              <CardHeader className="text-center pb-2 pt-8">
                <CardTitle className="text-2xl font-bold">{t('checkout.monthly.title')}</CardTitle>
                <CardDescription className="text-base">{t('checkout.monthly.description')}</CardDescription>
              </CardHeader>
              <CardContent className="text-center flex flex-col flex-1">
                <div className="py-4">
                  <div className="h-8 mb-2"></div>
                  <span className="text-5xl font-black bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                    {t('checkout.monthly.price')}
                  </span>
                  <span className="text-muted-foreground text-lg">{t('checkout.monthly.period')}</span>
                </div>

                <Button 
                  size="lg"
                  onClick={() => handleSubscribe('monthly')}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-lg py-6"
                  data-testid="button-subscribe-monthly"
                >
                  {t('checkout.monthly.button')}
                </Button>
                
                <div className="space-y-3 py-6 flex-1">
                  {planFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 text-left">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{t(feature.titleKey)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex"
          >
            <Card className="relative w-full border-2 border-purple-500 shadow-lg shadow-purple-500/20 hover-elevate flex flex-col" data-testid="card-pricing-annual">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 text-white px-4 py-1 text-sm font-semibold">
                  <Crown className="w-4 h-4 mr-1" />
                  {t('checkout.annual.popular')}
                </Badge>
              </div>
              
              <CardHeader className="text-center pb-2 pt-8">
                <CardTitle className="text-2xl font-bold">{t('checkout.annual.title')}</CardTitle>
                <CardDescription className="text-base">{t('checkout.annual.description')}</CardDescription>
              </CardHeader>
              <CardContent className="text-center flex flex-col flex-1">
                <div className="py-4">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <span className="text-2xl text-muted-foreground line-through decoration-red-500 decoration-2">
                      {t('checkout.annual.originalPrice')}
                    </span>
                    <Badge variant="destructive" className="bg-red-500 text-white font-bold">
                      {t('checkout.annual.savings')}
                    </Badge>
                  </div>
                  <span className="text-5xl font-black bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent">
                    {t('checkout.annual.price')}
                  </span>
                  <span className="text-muted-foreground text-lg">{t('checkout.annual.period')}</span>
                </div>

                <Button 
                  size="lg"
                  onClick={() => handleSubscribe('annual')}
                  className="w-full bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-700 hover:via-pink-600 hover:to-orange-600 text-white text-lg py-6 shadow-lg shadow-purple-500/30"
                  data-testid="button-subscribe-annual"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  {t('checkout.annual.button')}
                </Button>
                
                <div className="space-y-3 py-6 flex-1">
                  {planFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 text-left">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{t(feature.titleKey)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center justify-center gap-6 mt-10 text-sm text-muted-foreground"
        >
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-500" />
            <span>{t('checkout.securePayment')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span>{t('checkout.guarantee')}</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
