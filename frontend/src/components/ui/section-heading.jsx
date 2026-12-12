import { cn } from "@/lib/utils";

/**
 * Clean editorial section header relying on typography, spacing, and alignment.
 */
export function SectionHeading({
  title,
  subtitle,
  align = "left",
  className,
  action,
}) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isCentered
          ? "items-center text-center"
          : "md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="space-y-2.5 max-w-2xl">
        <h2 className="text-3xl sm:text-4xl md:text-[2.65rem] font-bold text-primary heading-section">
          {title}
        </h2>
        {subtitle && (
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
