import { useLanguage } from "../../i18n/LanguageContext";
import { Check } from "lucide-react";

const STEP_KEYS = [
  "checkout.contactStep",
  "checkout.deliveryStep",
  "checkout.paymentStep",
];

export function Stepper({ current }) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center mb-12 w-full max-w-lg mx-auto px-2">
      {STEP_KEYS.map((key, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <div
            key={key}
            className={`flex items-center ${
              i < STEP_KEYS.length - 1 ? "flex-1" : ""
            }`}
          >
            <div className="flex flex-col items-center gap-2 relative z-10">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  done
                    ? "bg-primary text-primary-foreground border-2 border-primary"
                    : active
                    ? "bg-brand-accent-dark text-white border-2 border-brand-accent-dark ring-4 ring-brand-accent/20"
                    : "bg-card text-muted-foreground border-2 border-border-strong"
                }`}
              >
                {done ? <Check className="w-4 h-4" /> : n}
              </div>
              <span
                className={`text-[11px] font-bold tracking-wider uppercase absolute -bottom-6 whitespace-nowrap transition-colors duration-300 ${
                  active
                    ? "text-brand-accent-ink"
                    : done
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {t(key)}
              </span>
            </div>
            {i < STEP_KEYS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2.5 rounded-full transition-colors duration-300 ${
                  done ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
