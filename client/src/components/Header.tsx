import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Brain, FileText, LogOut, Home } from "lucide-react";

export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-header text-header-foreground" data-testid="header-global">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="flex items-center gap-2 hover-elevate active-elevate-2"
            onClick={() => setLocation("/")}
            data-testid="button-home-logo"
          >
            <Brain className="h-6 w-6" />
            <span className="font-bold text-lg hidden sm:inline">
              AI Skill Accelerator
            </span>
          </Button>
        </div>

        {/* Navigation and Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/")}
                data-testid="button-nav-home"
                className="hidden md:flex hover-elevate active-elevate-2"
              >
                <Home className="h-4 w-4 mr-2" />
                {t('navigation.home')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/create-cv")}
                data-testid="button-nav-cv"
                className="hidden md:flex hover-elevate active-elevate-2"
              >
                <FileText className="h-4 w-4 mr-2" />
                {t('cvCreator.title')}
              </Button>
              {user && (
                <span className="text-sm hidden lg:inline" data-testid="text-header-user">
                  {user.firstName || user.email}
                </span>
              )}
            </>
          )}
          
          <LanguageSwitcher />
          <ThemeToggle />
          
          {isAuthenticated && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              data-testid="button-header-logout"
              className="hover-elevate active-elevate-2"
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
