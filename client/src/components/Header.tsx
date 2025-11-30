import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { LogOut, LogIn } from "lucide-react";
import logoImage from "@assets/Replit_1764364359339.png";
import owlImage from "@assets/Coruja _1764506415439.png";

export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-header dark:bg-gradient-to-r dark:from-purple-200 dark:via-pink-300 dark:to-orange-300 text-header-foreground dark:text-gray-800" data-testid="header-global">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 pl-2">
        {/* Logo and Title */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="flex items-center gap-0 hover-elevate active-elevate-2 px-0"
            onClick={() => setLocation("/")}
            data-testid="button-home-logo"
          >
            <div className="h-14 w-12 overflow-hidden flex items-center justify-end">
              <img 
                src={owlImage} 
                alt="JobGuru AI Owl" 
                className="h-14 w-auto object-contain scale-150"
                data-testid="img-owl"
              />
            </div>
            <img 
              src={logoImage} 
              alt="JobGuru AI Logo" 
              className="h-36 w-auto object-contain -ml-8"
              data-testid="img-logo"
            />
          </Button>
        </div>

        {/* Navigation and Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user && (
            <span className="text-sm hidden lg:inline" data-testid="text-header-user">
              {user.firstName || user.email}
            </span>
          )}
          
          <LanguageSwitcher />
          <ThemeToggle />
          
          {isAuthenticated ? (
            <Button
              variant="outline"
              onClick={() => window.location.href = '/api/logout'}
              data-testid="button-header-logout"
              className="header-action-gradient"
            >
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t('common.logout')}</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-header-login"
              className="header-action-gradient"
            >
              <LogIn className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t('common.login')}</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
