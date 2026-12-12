import { NavLink } from "react-router-dom";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative overflow-hidden inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:text-white",
        accent:
          "bg-brand-accent-dark text-white shadow-xs hover:text-white",
        outline:
          "border border-border-strong bg-card text-primary hover:border-primary hover:text-primary-foreground",
        ghost:
          "text-foreground hover:bg-secondary",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-red-700",
        link: "text-primary underline-offset-4 hover:underline rounded-none px-0",
        minimal:
          "rounded-lg border border-border bg-card hover:bg-secondary hover:border-border-strong text-foreground",
        hero:
          "border border-white/35 text-white backdrop-blur-md bg-white/10 hover:border-white hover:text-primary",
      },
      size: {
        default: "h-10 px-5 py-2",
        xs: "h-7 px-2.5 text-xs rounded-lg",
        sm: "h-9 px-4 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "size-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const FILL_OVERLAY_CLASS = {
  default: "bg-brand-accent-dark",
  accent: "bg-primary",
  outline: "bg-primary",
  hero: "bg-white",
};

function Button({
  className,
  variant = "default",
  size,
  asChild = false,
  to,
  type = "button",
  children,
  ...props
}) {
  const fillClass = FILL_OVERLAY_CLASS[variant];

  const innerContent =
    fillClass && !asChild ? (
      <>
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 translate-y-[102%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-y-0",
            fillClass
          )}
        />
        <span className="relative z-10 inline-flex items-center justify-center gap-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:-translate-y-[1px]">
          {children}
        </span>
      </>
    ) : (
      children
    );

  // Preserve the `to` prop — renders a NavLink styled as a button.
  if (to) {
    return (
      <NavLink
        to={to}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {innerContent}
      </NavLink>
    );
  }

  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {innerContent}
    </Comp>
  );
}

export { Button };
