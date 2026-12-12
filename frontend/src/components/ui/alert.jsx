import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative w-full rounded-xl border p-3.5 text-sm [&>svg]:size-4 [&>svg]:shrink-0 flex items-start gap-2.5",
  {
    variants: {
      variant: {
        default: "bg-card border-border text-foreground",
        destructive: "bg-red-50/90 border-red-200/80 text-red-700",
        warning: "bg-brand-accent-soft border-brand-accent/25 text-brand-accent-ink",
        info: "bg-secondary border-border-strong text-foreground",
        muted: "bg-secondary/70 border-border text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Alert({ className, variant, ...props }) {
  return (
    <div
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }) {
  return (
    <p className={cn("font-semibold leading-tight", className)} {...props} />
  );
}

function AlertDescription({ className, ...props }) {
  return <div className={cn("text-sm", className)} {...props} />;
}

export { Alert, AlertTitle, AlertDescription };
