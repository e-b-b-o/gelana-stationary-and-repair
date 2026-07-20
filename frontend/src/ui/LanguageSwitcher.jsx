import { useLanguage } from "../i18n/LanguageContext";
import { LANGUAGES } from "../i18n";
import { ChevronDown } from "lucide-react";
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
      <DropdownMenuTrigger className="flex items-center gap-1 hover:opacity-70 transition font-medium text-sm outline-none">
        {currentLang.short}
        <ChevronDown className="w-4 h-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36 z-[100]">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => {
              setLocale(lang.code);
              setTimeout(() => window.location.reload(), 10);
            }}
            className={`cursor-pointer ${locale === lang.code ? "font-bold text-primary bg-primary/5" : ""}`}
          >
            <span className="w-8 text-xs font-bold text-muted-foreground mr-1">{lang.short}</span>
            <span>{lang.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LanguageSwitcher;
