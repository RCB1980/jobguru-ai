import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

export function BackButton() {
  const [location, setLocation] = useLocation();
  const isMobile = useIsMobile();
  
  const goToHome = () => {
    setLocation("/");
  };

  const isHomePage = location === "/";

  // Hide on mobile - mobile has its own back button in the feature header
  if (isMobile) {
    return null;
  }

  return (
    <AnimatePresence>
      {!isHomePage && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          onClick={goToHome}
          data-testid="button-back-navigation"
          className="fixed left-4 top-4 z-[60] flex items-center justify-center w-10 h-10 rounded-lg bg-card border border-border shadow-md hover-elevate active-elevate-2 transition-all duration-200"
          aria-label="Go to home"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
