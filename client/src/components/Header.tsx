import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { LogOut, LogIn, Loader2 } from "lucide-react";
import logoImage from "@assets/Replit_1764364359339.png";

export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated, user, logout, isLogoutPending } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      setLocation("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-header dark:bg-gradient-to-r dark:from-purple-200 dark:via-pink-300 dark:to-orange-300 text-header-foreground dark:text-gray-800" data-testid="header-global">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 pl-2">
        {/* Logo and Title */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="flex items-center gap-2 hover-elevate active-elevate-2 px-1"
            onClick={() => setLocation("/")}
            data-testid="button-home-logo"
          >
            <img 
              src={logoImage} 
              alt="JobGuru AI Logo" 
              className="h-36 w-auto object-contain"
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
              onClick={handleLogout}
              disabled={isLogoutPending}
              data-testid="button-header-logout"
              className="header-action-gradient"
            >
              {isLogoutPending ? (
                <Loader2 className="h-4 w-4 animate-spin sm:mr-2" />
              ) : (
                <LogOut className="h-4 w-4 sm:mr-2" />
              )}
              <span className="hidden sm:inline">{t('common.logout')}</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setLocation("/login")}
              data-testid="button-header-login"
              className="header-action-gradient"
            >
              <LogIn className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t('auth.loginButton')}</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
