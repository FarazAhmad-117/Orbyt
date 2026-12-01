import { ArrowUpRight, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Wordmark } from "@/components/brand";
import { Reveal, RiseWords } from "@/components/motion";
import {
  BackToTop,
  FooterWordmark,
  ThemeToggle,
} from "@/components/site-controls";
import { buttonVariants } from "@/components/ui/button";

// Shared chrome for the public pages (landing, pricing, self-host, brand).
export const REPO_URL = "https://github.com/FarazAhmad-117/Orbyt";

const NAV = [
  ["Services", "/#services"],
  ["Pricing", "/pricing"],
  ["Self-host", "/self-host"],
] as const;

type FooterLinkItem = readonly [label: string, href: string, external?: true];
const COLUMNS: readonly (readonly [string, readonly FooterLinkItem[]])[] = [
  [
    "Product",
    [
      ["Services", "/#services"],
      ["How it runs", "/#line"],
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

/** Section and page headings on the public pages: one size, condensed, tight. */
export const H2 =
  "text-4xl leading-none font-extrabold tracking-[-0.02em] text-balance font-stretch-condensed sm:text-5xl";

const navLink =
  "rounded-md px-3 py-2 font-medium text-white/75 transition-colors hover:text-white";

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

/** Opens the repository so people can star it. The star fills amber and turns on hover. */
function StarOnGithub({ className }: { className?: string }) {
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star Orbyt on GitHub (opens in a new tab)"
      className={cn(
        "group inline-flex h-9 items-center gap-2 rounded-md border border-white/25 px-3 text-sm font-semibold text-white/85 transition-colors hover:border-board-amber hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        className,
      )}
    >
      <GithubMark className="size-4" />
      <span className="hidden sm:inline lg:hidden">Star</span>
      <span className="hidden lg:inline">Star on GitHub</span>
      <Star className="size-4 transition-all duration-500 ease-out group-hover:scale-110 group-hover:rotate-[72deg] group-hover:fill-board-amber group-hover:text-board-amber" />
    </a>
  );
}

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 bg-ink text-white"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:gap-5 sm:px-6">
        <Link href="/" aria-label="Orbyt home">
          <Wordmark />
        </Link>
        <nav
          aria-label="Site"
          className="ml-auto flex items-center gap-1 text-sm"
        >
          {NAV.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={`${navLink} hidden md:inline`}
            >
              {label}
            </Link>
          ))}
          <StarOnGithub className="mx-1 hidden md:inline-flex" />
          <ThemeToggle className="mr-1 hidden lg:inline-flex" />
          <Link href="/sign-in" className={navLink}>
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className={buttonVariants({ variant: "signal", size: "sm" })}
          >
            Create account
          </Link>
        </nav>
      </div>
      {/* Phones have no room for the links beside the buttons, so they get their own row. */}
      <nav
        aria-label="Site sections"
        className="flex items-center gap-1 border-t border-white/15 px-2 py-1 text-sm md:hidden"
      >
        {NAV.map(([label, href]) => (
          <Link key={href} href={href} className={navLink}>
            {label}
          </Link>
        ))}
        <StarOnGithub className="ml-auto" />
        <ThemeToggle />
      </nav>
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
      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-12 px-4 pt-20 pb-10 sm:px-6 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <Reveal kind="none" className="grid content-start gap-6">
          <p className="max-w-xs text-3xl leading-[1.02] font-extrabold tracking-[-0.015em] text-balance font-stretch-condensed">
            <RiseWords text="Every send, reply and follow-up, on schedule." />
          </p>
          <StarOnGithub className="w-fit" />
        </Reveal>
        {COLUMNS.map(([title, links], i) => (
          <Reveal key={title} i={i + 1} className="grid content-start gap-4">
            <h2 className="text-xs font-bold tracking-[0.08em] text-white/60 uppercase">
              {title}
            </h2>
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
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
