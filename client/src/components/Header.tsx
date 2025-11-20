import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { LogOut } from "lucide-react";
import owlLogo from "@assets/Gemini_Generated_Image_mdpuj8mdpuj8mdpu_1763613018386.png";
import jobguruLogo from "@assets/unnamed 2_1763613041107.jpg";

export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-header text-header-foreground" data-testid="header-global">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            data-testid="button-home-logo"
            className="flex items-center gap-3"
          >
            <img src={owlLogo} alt="Owl Logo" className="h-12 w-12 object-contain" />
            <img src={jobguruLogo} alt="JobGuru" className="h-8 object-contain" />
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
              size="sm"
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
