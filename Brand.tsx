import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9", className)} aria-hidden="true">
      <path fill="currentColor" d="M50 4H20L5 18 2 39l13 18 24 4 18-13-13-12-9 9-11-1-7-8 1-11 8-8 12 1 8 8 15-12L50 4Z" />
      <rect x="27" y="25" width="14" height="14" rx="1.5" fill="#B6FF3B" />
    </svg>
  );
}

export function Brand({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <BrandMark className="size-8 shrink-0" />
      {!compact && <span className="brand-wordmark whitespace-nowrap font-display text-[17px] font-extrabold tracking-[-0.045em]">CUSTOM <span className="text-lime">LAB</span></span>}
    </span>
  );
}
