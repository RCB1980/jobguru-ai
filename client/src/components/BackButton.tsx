import { motion } from "framer-motion";
import { ArrowLeft, Home } from "lucide-react";
import { useLocation } from "wouter";

export function BackButton() {
  const [location, setLocation] = useLocation();

  const isHomePage = location === "/";

  const handleClick = () => {
    if (isHomePage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/");
    }
  };

  return (
    <motion.button
      initial={{ opacity: 0, x: -20, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      onClick={handleClick}
      data-testid="button-back"
      className="fixed top-20 left-4 z-50 flex items-center justify-center w-12 h-12 rounded-xl header-action-gradient shadow-lg transition-all duration-300"
      aria-label={isHomePage ? "Go to top" : "Go back"}
    >
      {isHomePage ? (
        <Home className="w-5 h-5 text-white" />
      ) : (
        <ArrowLeft className="w-5 h-5 text-white" />
      )}
    </motion.button>
  );
}
