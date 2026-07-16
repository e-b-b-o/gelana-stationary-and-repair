import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative w-full rounded-md border p-3 text-sm [&>svg]:size-4 [&>svg]:shrink-0 flex items-start gap-2",
  {
    variants: {
      variant: {
        default: "bg-background border-border text-foreground",
        destructive: "bg-red-50 border-red-100 text-red-600",
        warning: "bg-orange-50 border-orange-100 text-orange-700",
        info: "bg-blue-50 border-blue-100 text-blue-700",
        muted: "bg-secondary border-border text-muted-foreground",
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
