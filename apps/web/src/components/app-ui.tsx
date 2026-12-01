"use client";

import { Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

/** Light/dark switch for the signed-in shells. */
export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Switch between light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="relative"
    >
      <Moon className="absolute scale-100 rotate-0 transition-transform duration-300 dark:scale-0 dark:rotate-90" />
      <Sun className="absolute scale-0 -rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0" />
    </Button>
  );
}

// Small building blocks shared by the signed-in pages, so every screen speaks the same visual language.

// Six calm tints so people are told apart at a glance; chosen from the name, so they never change.
const TINTS = [
  "bg-signal/12 text-signal",
  "bg-ok/15 text-ok",
  "bg-warn/18 text-warn",
  "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-foreground/10 text-foreground",
] as const;

export const initials = (name: string | null | undefined, email?: string) => {
  const source = (name?.trim() || email?.split("@")[0] || "?").replace(
    /[^\p{L}\p{N} ]/gu,
    " ",
  );
  const parts = source.split(/\s+/).filter(Boolean);
  return (
    (parts.length > 1
      ? parts[0]![0]! + parts[parts.length - 1]![0]!
      : (parts[0] ?? "?").slice(0, 2)
    ).toUpperCase() || "?"
  );
};

export function Avatar({
  name,
  email,
  className,
}: {
  name?: string | null;
  email?: string;
  className?: string;
}) {
  const key = name || email || "?";
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold",
        TINTS[h % TINTS.length],
        className,
      )}
    >
      {initials(name, email)}
    </span>
  );
}

/** The top of every page: one heading (the shell styles h1), a line of purpose, and the page's actions. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="page-span flex flex-wrap items-end gap-x-4 gap-y-3">
      <div className="mr-auto grid min-w-0 gap-1.5">
        <h1>{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-md bg-foreground/8 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

/** A number that matters, with a plain label. Optionally a link to where it lives. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "ink",
  href,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  tone?: "ink" | "signal" | "ok" | "warn";
  href?: string;
}) {
  const chip = {
    ink: "bg-foreground/8 text-foreground",
    signal: "bg-signal/12 text-signal",
    ok: "bg-ok/15 text-ok",
    warn: "bg-warn/18 text-warn",
  }[tone];
  const body = (
    <>
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-lg transition-transform duration-300 group-hover/stat:scale-105",
          chip,
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="tabular text-2xl leading-none font-extrabold tracking-[-0.02em] font-stretch-condensed">
          {value}
        </span>
        {hint && (
          <span className="truncate text-xs text-muted-foreground">{hint}</span>
        )}
      </span>
    </>
  );
  const cls =
    "group/stat flex items-center gap-4 rounded-xl bg-card p-4 shadow-xs ring-1 ring-foreground/10 transition-all duration-200";
  return href ? (
    <Link
      href={href}
      className={cn(
        cls,
        "hover:-translate-y-0.5 hover:shadow-md hover:ring-foreground/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** A titled panel: the one container used for groups of related content on the dashboard and elsewhere. */
export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "grid content-start gap-3 rounded-xl bg-card p-5 shadow-xs ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <h2 className="text-lg leading-none font-extrabold tracking-[-0.01em] font-stretch-condensed">
          {title}
        </h2>
        {action && <div className="ml-auto text-sm">{action}</div>}
      </div>
      {children}
    </section>
  );
}
