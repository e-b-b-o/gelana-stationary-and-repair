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
    <div className={`flex-1 flex flex-col justify-center items-center text-center px-4 animate-fade-in-up ${compact ? "py-10 sm:py-16" : "min-h-[calc(100vh-60px)] py-20"}`}>
      {Icon && <Icon className="w-16 h-16 sm:w-20 sm:h-20 text-gray-300 mb-6 drop-shadow-sm" />}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-primary mb-3">
        {title}
      </h2>
      <p className="text-gray-500 mb-8 max-w-md text-sm md:text-base leading-relaxed">
        {description}
      </p>
      {actionText && (
        <Button
          to={actionTo}
          onClick={onAction}
          size="lg"
          className="sm:px-10 shadow-sm"
        >
          {actionText}
        </Button>
      )}
    </div>
  );
}
