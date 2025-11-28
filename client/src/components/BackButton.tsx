import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export function BackButton() {
  const [, setLocation] = useLocation();
  
  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/");
    }
  };

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      onClick={handleBack}
      data-testid="button-back-navigation"
      className="fixed left-4 top-4 z-[60] flex items-center justify-center w-10 h-10 rounded-lg bg-card border border-border shadow-md hover-elevate active-elevate-2 transition-all duration-200"
      aria-label="Go back"
    >
      <ArrowLeft className="w-5 h-5 text-foreground" />
    </motion.button>
  );
}
