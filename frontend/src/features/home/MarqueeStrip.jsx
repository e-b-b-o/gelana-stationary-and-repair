import { useLanguage } from "../../i18n/LanguageContext";

function MarqueeStrip() {
  const { t } = useLanguage();

  const items = [
    t("categories.stationery"),
    t("categories.laptopParts"),
    t("booking.hardwareRepair"),
    t("booking.softwareRepair"),
    t("booking.screenReplacement"),
    t("booking.cleaningMaintenance"),
    t("booking.batteryReplacement"),
    t("booking.keyboardReplacement"),
  ];

  // Duplicate items twice for a seamless CSS infinite scroll loop
  const track = [...items, ...items];

  return (
    <div
      aria-label={t("footer.services")}
      className="marquee-container w-full overflow-hidden border-y border-border bg-card py-4 select-none"
    >
      <div className="marquee-track flex w-max items-center gap-8 sm:gap-12 animate-marquee">
        {track.map((label, index) => (
          <div
            key={`${label}-${index}`}
            className="flex items-center gap-8 sm:gap-12 shrink-0"
          >
            <span className="text-sm sm:text-base font-semibold tracking-tight text-primary whitespace-nowrap">
              {label}
            </span>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-brand-accent shrink-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarqueeStrip;
