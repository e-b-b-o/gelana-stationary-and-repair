import { cn } from "@/lib/utils";

/**
 * Editorial section header with optional accent eyebrow pill and handwritten annotation.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  annotation,
  align = "left",
  className,
  action,
}) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isCentered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className={cn("space-y-3", isCentered ? "max-w-2xl" : "max-w-2xl")}>
        {eyebrow && (
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold tracking-wide text-foreground shadow-xs",
              isCentered && "mx-auto"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-bold text-primary heading-section">
          {title}
        </h2>
        {subtitle && (
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {subtitle}
          </p>
        )}
        {annotation && (
          <p className="font-hand text-xl text-brand-accent-ink -rotate-1 pt-0.5">
            {annotation}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
