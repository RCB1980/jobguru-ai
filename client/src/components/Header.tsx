import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { LogOut } from "lucide-react";
import logoImage from "@assets/nano_1764277091311.png";

export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-header dark:bg-gradient-to-r dark:from-purple-600 dark:to-pink-500 text-header-foreground dark:text-white" data-testid="header-global">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center">
          <Button
            variant="ghost"
            className="flex items-center hover-elevate active-elevate-2 px-2"
            onClick={() => setLocation("/")}
            data-testid="button-home-logo"
          >
            <img 
              src={logoImage} 
              alt="JobGuru AI" 
              className="h-12 w-auto mix-blend-multiply dark:mix-blend-screen dark:brightness-110"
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
          
          {isAuthenticated && (
            <Button
              variant="outline"
              onClick={() => window.location.href = '/api/logout'}
              data-testid="button-header-logout"
              className="header-action-gradient"
            >
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t('common.logout')}</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
