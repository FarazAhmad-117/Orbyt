"use client";

import { ArrowUp, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import type { CSSProperties } from "react";
import { cn } from "cn";
import { Reveal, scrollToTop } from "@/components/motion";

// Small interactive pieces of the public header and footer. Built for ink: the header and footer
// are sign fields in both themes, so these use white borders and text.
const control =
  "inline-flex h-9 items-center rounded-md border border-white/25 text-sm font-semibold text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Light or dark. Both icons are always present and the theme class decides which shows, so there is no flash. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Switch between light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        control,
        "relative size-9 justify-center hover:bg-white/10",
        className,
      )}
    >
      <Moon className="absolute size-[1.05rem] scale-100 rotate-0 transition-transform duration-500 ease-out dark:scale-0 dark:rotate-90" />
      <Sun className="absolute size-[1.05rem] scale-0 -rotate-90 transition-transform duration-500 ease-out dark:scale-100 dark:rotate-0" />
    </button>
  );
}

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={cn(
        control,
        "group gap-2 pr-2.5 pl-3 hover:border-board-amber hover:bg-board-amber hover:text-ink",
      )}
    >
      Back to top
      <ArrowUp className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
    </button>
  );
}

/** The giant footer wordmark: letters rise in once, then lift and turn amber as the pointer passes. */
export function FooterWordmark() {
  return (
    <Reveal
      kind="none"
      className="footer-word mx-auto w-full max-w-6xl px-4 sm:px-6"
    >
      <p
        aria-hidden
        className="pb-[0.1em] text-[clamp(6rem,36vw,33rem)] leading-[0.8] font-extrabold tracking-[-0.04em] select-none font-stretch-condensed"
      >
        {"Orbyt".split("").map((letter, i) => (
          <span key={i} className="rise">
            <span style={{ "--i": i } as CSSProperties}>
              <span className="footer-letter">{letter}</span>
            </span>
          </span>
        ))}
      </p>
    </Reveal>
  );
}
