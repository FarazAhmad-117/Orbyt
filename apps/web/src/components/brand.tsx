import { useId } from "react";
import { cn } from "cn";

/**
 * The Orbyt mark: a planet, a ring tilted -22° that passes behind it and then in front, and one lime
 * satellite riding the ring. Drawn once; the planet and ring take currentColor, the satellite is always lime
 * with a dark rim so it reads on paper and on ink. The same geometry is in public/brand/*.svg and
 * src/app/icon.svg; change all together.
 */
export function OrbitMark({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  // The planet is cut where the ring crosses in front of it; the mask id must be unique per instance.
  const id = useId();
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g
        transform="rotate(-22 16 16)"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <mask
          id={id}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="32"
          height="32"
        >
          <rect width="32" height="32" fill="#fff" />
          <path d="M1 16A15 4 0 0 0 31 16" stroke="#000" strokeWidth="3.8" />
        </mask>
        <path d="M1 16A15 4 0 0 1 31 16" strokeWidth="1.8" />
        <circle
          cx="16"
          cy="16"
          r="8.2"
          fill="currentColor"
          stroke="none"
          mask={`url(#${id})`}
        />
        <path d="M1 16A15 4 0 0 0 31 16" strokeWidth="1.8" />
        <circle
          cx="27"
          cy="18.7"
          r="2.9"
          fill="var(--lime)"
          stroke="oklch(0.17 0.028 165)"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}

/** The mark and the name, lowercase: the name is one word, so it is set like one. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <OrbitMark />
      <span className="font-heading text-[1.4rem] leading-none font-extrabold tracking-[-0.045em]">
        orbyt
      </span>
    </span>
  );
}
