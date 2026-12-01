import { ArrowUpRight, Check, ChevronDown, Menu, Star } from "lucide-react";
import Link from "next/link";
import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import { cn } from "cn";
import { PRODUCT } from "@/app/product/menu";
import { Wordmark } from "@/components/brand";
import { Reveal, RiseWords } from "@/components/motion";
import {
  BackToTop,
  FooterWordmark,
  ThemeToggle,
} from "@/components/site-controls";
import { buttonVariants } from "@/components/ui/button";

// Shared chrome for the public pages (home, pricing, self-host, brand).
export const REPO_URL = "https://github.com/FarazAhmad-117/Orbyt";

// "Product" is a menu of its own (see SiteHeader); these sit beside it.
const NAV = [
  ["Integrations", "/integrations"],
  ["Security", "/security"],
  ["Self-host", "/self-host"],
  ["Pricing", "/pricing"],
] as const;

type FooterLinkItem = readonly [label: string, href: string, external?: true];
const COLUMNS: readonly (readonly [string, readonly FooterLinkItem[]])[] = [
  [
    "Product",
    PRODUCT.map((p): FooterLinkItem => [p.name, `/product/${p.slug}`]),
  ],
  [
    "Explore",
    [
      ["Integrations", "/integrations"],
      ["Move from GoHighLevel", "/switch"],
      ["Security", "/security"],
      ["Pricing", "/pricing"],
    ],
  ],
  [
    "Open source",
    [
      ["Self-host", "/self-host"],
      ["GitHub", REPO_URL, true],
      ["Brand", "/brand"],
    ],
  ],
  [
    "Account",
    [
      ["Sign in", "/sign-in"],
      ["Create account", "/sign-up"],
    ],
  ],
];

/** Section and page headings on the public pages: one size, tight, balanced. */
export const H2 =
  "text-4xl leading-[1.02] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl";

// The GitHub mark (Octicons, MIT): brand marks are not in the icon set we use.
function GithubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

/** Opens the repository so people can star it. `tone` is the surface it sits on. */
function StarOnGithub({
  className,
  tone = "paper",
}: {
  className?: string;
  tone?: "paper" | "ink";
}) {
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star Orbyt on GitHub (opens in a new tab)"
      className={cn(
        "group inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "paper"
          ? "border-border bg-card text-foreground hover:border-foreground/40"
          : "border-white/25 text-white/85 hover:border-lime hover:text-white focus-visible:outline-white",
        className,
      )}
    >
      <GithubMark className="size-4" />
      <span>Star</span>
      <Star
        className={cn(
          "size-4 transition-all duration-500 ease-out group-hover:scale-110 group-hover:rotate-[72deg]",
          tone === "paper"
            ? "group-hover:fill-lime group-hover:text-ink"
            : "group-hover:fill-lime group-hover:text-lime",
        )}
      />
    </a>
  );
}

const navLink =
  "rounded-full px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-muted hover:text-foreground";

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 px-3 pt-3 sm:px-6"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="relative mx-auto flex h-14 w-full max-w-6xl items-center gap-1 rounded-full border bg-card pr-2 pl-5 shadow-[0_8px_28px_-14px_rgb(10_30_20/0.35)]">
        <Link href="/" aria-label="Orbyt home" className="mr-3">
          <Wordmark />
        </Link>
        <nav aria-label="Site" className="hidden items-center md:flex">
          {/* Opens on hover and on keyboard focus, with no script. */}
          <div className="group relative">
            <Link
              href="/#product"
              className={cn(navLink, "inline-flex items-center gap-1")}
            >
              Product
              <ChevronDown
                className="size-3.5 transition-transform duration-200 group-focus-within:rotate-180 group-hover:rotate-180"
                aria-hidden
              />
            </Link>
            <div className="invisible absolute top-full left-0 pt-3 opacity-0 transition duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="grid w-140 grid-cols-2 gap-1 rounded-2xl border bg-card p-2 shadow-[0_24px_50px_-20px_rgb(10_30_20/0.4)]">
                {PRODUCT.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/product/${p.slug}`}
                    className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-muted focus-visible:bg-muted"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-signal">
                      <p.icon className="size-4.5" aria-hidden />
                    </span>
                    <span className="grid leading-snug">
                      <span className="font-heading font-bold tracking-[-0.01em]">
                        {p.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {p.blurb}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className={navLink}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <StarOnGithub className="hidden sm:inline-flex" />
          <Link
            href="/sign-in"
            className="hidden rounded-full px-3.5 py-2 text-sm font-semibold hover:bg-muted sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ variant: "signal" }),
              "h-9 rounded-full px-4",
            )}
          >
            Get started
          </Link>
          {/* Phones: the same links, in a menu that needs no script. */}
          <details className="group relative md:hidden">
            <summary
              aria-label="Menu"
              className="grid size-9 cursor-pointer list-none place-items-center rounded-full hover:bg-muted [&::-webkit-details-marker]:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </summary>
            <div className="absolute top-12 right-0 grid max-h-[75vh] w-64 gap-1 overflow-y-auto rounded-2xl border bg-card p-2 shadow-lg">
              {PRODUCT.map((p) => (
                <Link
                  key={p.slug}
                  href={`/product/${p.slug}`}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  <p.icon className="size-4 text-signal" aria-hidden />
                  {p.name}
                </Link>
              ))}
              <hr className="my-1" />
              {NAV.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  {label}
                </Link>
              ))}
              <Link
                href="/sign-in"
                className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted"
              >
                Sign in
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
}) {
  const cls =
    "link-slide group inline-flex items-center gap-1 text-white/75 hover:text-white focus-visible:text-white";
  const label = (
    <>
      {children}
      {external && (
        <ArrowUpRight className="size-3.5 -translate-x-1 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />
      )}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {label}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {label}
    </Link>
  );
}

export function SiteFooter() {
  return (
    <footer className="overflow-hidden bg-ink text-white">
      {/* z-10: the wordmark's letter boxes reach up behind the links, which must stay on top. */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-12 px-4 pt-20 pb-10 sm:px-6 md:grid-cols-[1.5fr_repeat(4,1fr)]">
        <Reveal kind="none" className="grid content-start gap-6">
          <p className="max-w-xs text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] text-balance font-heading">
            <RiseWords text="Keep every lead in" />{" "}
            <span className="serif-em text-lime">orbit.</span>
          </p>
          <StarOnGithub tone="ink" className="w-fit" />
        </Reveal>
        {COLUMNS.map(([title, links], i) => (
          <Reveal key={title} i={i + 1} className="grid content-start gap-4">
            <h2 className="text-sm font-semibold text-white/60">{title}</h2>
            <ul className="grid gap-2.5 text-sm">
              {links.map(([label, href, external]) => (
                <li key={label}>
                  <FooterLink href={href} external={external}>
                    {label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
      <FooterWordmark />
      <div className="border-t border-white/15">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-5 text-sm text-white/70 sm:px-6">
          <Wordmark className="text-white" />
          <span>Open source under AGPL-3.0</span>
          <Link href="/privacy" className="link-slide">
            Privacy
          </Link>
          <Link href="/terms" className="link-slide">
            Terms
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}

/** The frame every public page shares: page transition, header, main, footer. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </ViewTransition>
  );
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Top of an inner page: the headline (its last word in the serif italic), a lede, and optional buttons.
 * `data-ready` starts the headline rise as soon as the page paints.
 */
export function PageHero({
  lead,
  em,
  lede,
  children,
  className,
}: {
  lead: string;
  em: string;
  lede: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div data-ready="true" className={className}>
      <h1 className="max-w-4xl text-[clamp(2.75rem,6.5vw,5rem)] leading-[0.96] font-extrabold tracking-[-0.04em] text-balance">
        <RiseWords text={lead} />
        <span className="rise">
          <span style={step(lead.trim().split(/\s+/).length)}>
            <span className="serif-em text-signal">{em}</span>
          </span>
        </span>
      </h1>
      <p
        className="enter mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl"
        style={step(0)}
      >
        {lede}
      </p>
      {children && (
        <div
          className="enter mt-8 flex flex-wrap items-center gap-3"
          style={step(1)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/** A check-marked list: the "what you get" points under a heading. */
export function Bullets({ points }: { points: readonly string[] }) {
  return (
    <ul className="mt-6 grid gap-3">
      {points.map((p) => (
        <li key={p} className="flex gap-3 text-[0.95rem]">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-signal text-signal-foreground">
            <Check className="size-3" strokeWidth={3} aria-hidden />
          </span>
          {p}
        </li>
      ))}
    </ul>
  );
}

/** The closing panel of an inner page. */
export function CtaBand({
  title,
  text = "Create an account and you land in a ready workspace.",
}: {
  title: string;
  text?: string;
}) {
  return (
    <section className="px-3 pb-24 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-8 rounded-[2rem] bg-lime p-8 text-ink sm:rounded-[2.75rem] sm:p-14">
        <Reveal kind="none" className="mr-auto max-w-xl">
          <h2 className={H2}>
            <RiseWords text={title} />
          </h2>
          <p className="mt-3 text-lg text-ink/75">{text}</p>
        </Reveal>
        <Link
          href="/sign-up"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-12 rounded-full bg-ink px-7 text-base text-white hover:bg-ink-2",
          )}
        >
          Create an account
        </Link>
      </div>
    </section>
  );
}
