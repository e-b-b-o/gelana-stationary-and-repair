import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Small form-field wrapper: label + control + error message.
// Reproduces the old ui/Input label/error API for simple call sites.
function Field({ label, htmlFor, error, className, children }) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label && <Label htmlFor={htmlFor}>{label}</Label>}
      {children}
      {error && (
        <span className="text-xs font-medium text-destructive">{error}</span>
      )}
    </div>
  );
}

export { Field };
