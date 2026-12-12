import { Button } from "@/components/ui/button";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionText,
  actionTo,
  onAction,
  compact = false,
}) {
  return (
    <div
      className={`flex-1 flex flex-col justify-center items-center text-center px-4 animate-fade-in-up ${
        compact ? "py-12 sm:py-16" : "min-h-[calc(100vh-140px)] py-20"
      }`}
    >
      <div className="max-w-md mx-auto bg-card border border-border rounded-3xl p-8 sm:p-10 shadow-[var(--shadow-editorial)]">
        {Icon && (
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary border border-border text-primary">
            <Icon className="w-7 h-7" strokeWidth={1.75} />
          </div>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary mb-2.5">
          {title}
        </h2>
        <p className="text-muted-foreground mb-7 text-sm sm:text-base leading-relaxed">
          {description}
        </p>
        {actionText && (
          <Button
            to={actionTo}
            onClick={onAction}
            size="lg"
            className="sm:px-8"
          >
            {actionText}
          </Button>
        )}
      </div>
    </div>
  );
}
