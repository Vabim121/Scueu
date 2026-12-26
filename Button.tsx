import { forwardRef, type ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "md", loading, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "group relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full font-semibold transition-all duration-300 ease-out focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45",
        variant === "primary" && "bg-lime text-graphite shadow-[0_0_0_1px_rgba(182,255,59,.15),0_8px_28px_rgba(182,255,59,.12)] hover:-translate-y-0.5 hover:shadow-[0_10px_36px_rgba(182,255,59,.25)]",
        variant === "secondary" && "border border-line bg-surface text-foreground hover:-translate-y-0.5 hover:border-lime/45 hover:bg-surface-strong",
        variant === "ghost" && "text-muted hover:bg-surface hover:text-foreground",
        variant === "danger" && "border border-red-400/25 bg-red-400/10 text-red-300 hover:bg-red-400/15",
        size === "sm" && "min-h-9 px-3.5 text-xs",
        size === "md" && "min-h-11 px-5 text-sm",
        size === "lg" && "min-h-13 px-6 text-sm sm:px-7",
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});
