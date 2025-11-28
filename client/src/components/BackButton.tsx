import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export function BackButton() {
  const [location, setLocation] = useLocation();

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/");
    }
  };

  if (location === "/") {
    return null;
  }

  return (
    <motion.button
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      onClick={handleBack}
      data-testid="button-back"
      className="fixed top-20 left-4 z-50 flex items-center justify-center w-10 h-10 rounded-lg bg-card/90 backdrop-blur-sm border border-border shadow-lg hover-elevate active-elevate-2 transition-all duration-300"
      aria-label="Go back"
    >
      <ArrowLeft className="w-5 h-5 text-foreground" />
    </motion.button>
  );
}
