import { Link } from "@tanstack/react-router";
import { Infinity as InfinityIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl border border-border bg-background/80 shadow-lg",
        className ?? "h-11 w-11",
      )}
    >
      <InfinityIcon className="h-5 w-5 text-gold" strokeWidth={1.5} />
    </span>
  );
}

export function BrandLock({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3">
      <BrandMark />
      <span className="min-w-0">
        <span className="block truncate font-display text-lg leading-tight font-bold">
          Cosmic Mind Hub
        </span>
        {!compact && (
          <span className="block truncate text-[11px] leading-tight text-muted-foreground">
            Awaken. Heal. Transform. · Amit Narang
          </span>
        )}
      </span>
    </Link>
  );
}
