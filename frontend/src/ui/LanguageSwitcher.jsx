import { useLanguage } from "../i18n/LanguageContext";
import { LANGUAGES } from "../i18n";
import { ChevronDown, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  const currentLang = LANGUAGES.find((l) => l.code === locale) || LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Language"
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-border bg-card hover:bg-secondary hover:border-border-strong transition-colors font-semibold text-xs sm:text-sm text-foreground outline-none cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-muted-foreground" />
        <span>{currentLang.short}</span>
        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 z-[100]">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => {
              setLocale(lang.code);
              setTimeout(() => window.location.reload(), 10);
            }}
            className={`cursor-pointer justify-between ${
              locale === lang.code
                ? "font-semibold text-primary bg-secondary"
                : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-7 text-xs font-bold text-muted-foreground">
                {lang.short}
              </span>
              <span>{lang.label}</span>
            </div>
            {locale === lang.code && (
              <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LanguageSwitcher;
