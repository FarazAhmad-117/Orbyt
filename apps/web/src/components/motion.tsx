"use client";

import Lenis from "lenis";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

// ── A block that grows from 92% to full size as it scrolls into the viewport ────────────────────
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
        transform: "scale(calc(0.92 + 0.08 * var(--p, 1)))",
        transformOrigin: "50% 0",
      }}
    >
      {children}
    </div>
  );
}
