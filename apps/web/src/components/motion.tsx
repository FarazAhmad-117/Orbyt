"use client";

import Lenis from "lenis";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Intro ────────────────────────────────────────────────────────────────────────────────────────
// The landing page plays the boarding screen once per browser session. `ready` flips just as the
// curtain starts to lift, which is when the headline words begin to rise.
const listeners = new Set<() => void>();
let ready = false;
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const markReady = () => {
  ready = true;
  listeners.forEach((l) => l());
};

export const useIntroReady = () =>
  useSyncExternalStore(
    subscribe,
    () => ready || document.documentElement.dataset.intro === "done",
    () => false,
  );

export function Preloader() {
  useEffect(() => {
    const t = setTimeout(markReady, 1750); // the curtain lifts from 74% of its 2.4s run
    const safety = setTimeout(() => {
      markReady();
      document.documentElement.dataset.intro = "done";
    }, 3400);
    return () => {
      clearTimeout(t);
      clearTimeout(safety);
    };
  }, []);
  return (
    <div
      className="intro"
      aria-hidden
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget)
          document.documentElement.dataset.intro = "done";
      }}
    >
      <div className="intro-inner grid justify-items-center gap-6">
        <svg viewBox="0 0 32 32" className="size-28">
          <path
            d="M26.63 13.15A11 11 0 1 1 18.85 5.37"
            fill="none"
            stroke="#fff"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* The dot circles the orbit once and docks in the gap: the logo, assembling. */}
          <g className="intro-dot">
            <circle cx="23.78" cy="8.22" r="3.2" fill="var(--signal)" />
          </g>
        </svg>
        <p className="tabular flex items-baseline gap-3 font-extrabold font-stretch-condensed">
          <span className="intro-count text-6xl text-board-amber" />
          <span className="text-sm font-bold tracking-[0.08em] text-white/70 uppercase">
            Boarding
          </span>
        </p>
      </div>
    </div>
  );
}

// ── Smooth scroll ────────────────────────────────────────────────────────────────────────────────
let lenisInstance: Lenis | null = null;

/** Back to the top, easing the same way the page scrolls. */
export const scrollToTop = () =>
  lenisInstance
    ? lenisInstance.scrollTo(0, { duration: 1.4 })
    : window.scrollTo({ top: 0, behavior: "smooth" });

export function SmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenisInstance = lenis;
    let id = requestAnimationFrame(function raf(t) {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      lenisInstance = null;
      lenis.destroy();
    };
  }, []);
  return null;
}

// ── Words that rise out of their own line ────────────────────────────────────────────────────────
export function RiseWords({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((w, i) => (
    <span key={i}>
      <span className="rise">
        <span style={{ "--i": from + i } as CSSProperties}>{w}</span>
      </span>{" "}
    </span>
  ));
}

// ── Reveal when scrolled into view ───────────────────────────────────────────────────────────────
/** Sets data-in once visible. kind "clip" also reveals the block itself; "none" only wakes children. */
export function Reveal({
  children,
  kind = "clip",
  i = 0,
  className,
}: {
  children: ReactNode;
  kind?: "clip" | "none";
  i?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.in = "true";
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-reveal={kind}
      style={{ "--i": i } as CSSProperties}
      className={className}
    >
      {children}
    </div>
  );
}

// ── A block that grows from 90% to full size as it scrolls into the viewport ────────────────────
export function ScrollScale({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const p = Math.min(
        1,
        Math.max(0, (vh - el.getBoundingClientRect().top) / (vh * 0.9)),
      );
      el.style.setProperty("--p", p.toFixed(3));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: "scale(calc(0.9 + 0.1 * var(--p, 1)))",
        transformOrigin: "50% 0",
      }}
    >
      {children}
    </div>
  );
}

// ── The journey: the line fills as you scroll, and the tile you have reached turns red ──────────
export function Journey({
  stops,
}: {
  stops: readonly (readonly [name: string, body: string])[];
}) {
  const ref = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.65 - r.top) / r.height),
      );
      el.style.setProperty("--p", p.toFixed(3));
      setActive(Math.round(p * (stops.length - 1)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [stops.length]);
  return (
    <ol
      ref={ref}
      className="relative mt-12 grid gap-8 md:grid-cols-6 md:gap-5"
      style={{ "--p": 0 } as CSSProperties}
    >
      <div
        aria-hidden
        className="absolute top-4 bottom-4 left-[1.1rem] w-0.5 bg-border md:inset-x-0 md:top-[1.1rem] md:bottom-auto md:left-0 md:h-0.5 md:w-auto"
      />
      <div
        aria-hidden
        className="absolute top-4 bottom-4 left-[1.1rem] w-0.5 origin-top bg-foreground [scale:1_var(--p)] md:inset-x-0 md:top-[1.1rem] md:bottom-auto md:left-0 md:h-0.5 md:w-auto md:origin-left md:[scale:var(--p)_1]"
      />
      {stops.map(([name, body], i) => (
        <li key={name} className="relative pl-14 md:pt-14 md:pl-0">
          <span
            aria-hidden
            className={`tabular absolute top-0 left-0 inline-grid size-9 place-items-center rounded-sm border-2 text-sm font-extrabold transition-colors duration-300 font-stretch-condensed ${
              i === active
                ? "border-signal bg-signal text-white"
                : i < active
                  ? "border-foreground bg-foreground text-background"
                  : "border-foreground bg-background text-foreground"
            }`}
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="text-xl font-extrabold tracking-[-0.01em] font-stretch-condensed">
            {name}
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
        </li>
      ))}
    </ol>
  );
}
