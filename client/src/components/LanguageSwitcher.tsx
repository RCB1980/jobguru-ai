import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe } from "lucide-react";

const languages = [
  { code: "en-US", name: "English", flag: "🇺🇸" },
  { code: "pt-BR", name: "Português", flag: "🇧🇷" },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = async (lng: string) => {
    console.log('[LanguageSwitcher] Changing language from', i18n.language, 'to', lng);
    await i18n.changeLanguage(lng);
    console.log('[LanguageSwitcher] Language changed to', i18n.language);
    console.log('[LanguageSwitcher] localStorage i18nextLng:', localStorage.getItem('i18nextLng'));
  };

  const currentLanguage = languages.find(
    (lang) => lang.code === i18n.language || lang.code.startsWith(i18n.language)
  ) || languages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-language-switcher" className="header-action-gradient">
          <Globe className="h-5 w-5" />
          <span className="sr-only">Change language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            data-testid={`menu-item-language-${lang.code}`}
            className={i18n.language.startsWith(lang.code.split('-')[0]) ? "bg-accent" : ""}
          >
            <span className="mr-2">{lang.flag}</span>
            {lang.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
