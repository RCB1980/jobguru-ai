import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Brain, LogOut } from "lucide-react";

export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-header dark:bg-gradient-to-r dark:from-purple-600 dark:to-pink-500 text-header-foreground dark:text-white" data-testid="header-global">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 pl-16">
        {/* Logo and Title */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="flex items-center gap-2 hover-elevate active-elevate-2 px-2"
            onClick={() => setLocation("/")}
            data-testid="button-home-logo"
          >
            <div className="flex items-center gap-2">
              {/* Logo Icon */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-lg blur-sm opacity-75"></div>
                <div className="relative bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 p-1.5 rounded-lg">
                  <Brain className="h-5 w-5 text-white" />
                </div>
              </div>
              {/* Logo Text */}
              <div className="flex items-baseline gap-1 hidden sm:flex">
                <span className="font-bold text-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
                  JOBGURU
                </span>
                <span className="font-semibold text-sm bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent">
                  AI
                </span>
              </div>
            </div>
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
