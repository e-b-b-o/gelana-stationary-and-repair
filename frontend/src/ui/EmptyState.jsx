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
      <div className="max-w-md mx-auto space-y-4">
        {Icon && (
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-primary">
            <Icon className="w-6 h-6" strokeWidth={1.75} />
          </div>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {title}
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
          {description}
        </p>
        {actionText && (
          <div className="pt-2">
            <Button
              to={actionTo}
              onClick={onAction}
              size="lg"
              className="sm:px-7"
            >
              {actionText}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
