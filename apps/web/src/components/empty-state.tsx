import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { OrbitMark } from "@/components/brand";

/**
 * What a screen says when there is nothing in it yet: what this is for, and the first thing to do.
 * A slow orbit around the page's icon says "waiting for something to circle it"; it stops under reduced motion.
 */
export function EmptyState({
  title,
  children,
  actions,
  icon: Icon,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "orbit flex max-w-2xl flex-col gap-5 rounded-xl bg-card p-6 shadow-xs ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:gap-8 sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden
        className="relative grid size-24 shrink-0 place-items-center"
      >
        <span
          className="orbit-ring absolute inset-0 rounded-full border border-dashed border-foreground/25"
          style={{ "--orbit-time": "36s" } as React.CSSProperties}
        >
          <span className="absolute top-0 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-forest/40 bg-lime" />
        </span>
        <span className="grid size-14 place-items-center rounded-full bg-forest text-lime">
          {Icon ? (
            <Icon className="size-6" />
          ) : (
            <OrbitMark className="size-7" />
          )}
        </span>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <p className="text-xl font-extrabold tracking-[-0.01em] font-stretch-condensed">
            {title}
          </p>
          {children && (
            <p className="text-sm text-pretty text-muted-foreground">
              {children}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
