import type { Metadata } from "next";
import { Download } from "lucide-react";
import { ViewTransition } from "react";
import { cn } from "cn";
import { OrbitMark, Wordmark } from "@/components/brand";
import { H2, SiteFooter, SiteHeader } from "@/components/marketing";

export const metadata: Metadata = {
  title: "Brand · Orbyt",
  description:
    "The Orbyt mark, colours, type and voice: a planet, a ring and one satellite.",
};

// Values mirror :root in globals.css; hex is the sRGB approximation for people who cannot read oklch.
const COLOURS = [
  [
    "Ink",
    "bg-ink text-white",
    "#03130C",
    "oklch(0.17 0.028 165)",
    "Text, the app’s sidebar, dark bands.",
  ],
  [
    "Forest",
    "bg-forest text-white",
    "#003C25",
    "oklch(0.31 0.075 163)",
    "Large deep panels and the colour behind product screens.",
  ],
  [
    "Signal",
    "bg-signal text-signal-foreground",
    "#007A4C",
    "oklch(0.5 0.135 163)",
    "The action colour: buttons, links, selection. One main action per screen.",
  ],
  [
    "Lime",
    "bg-lime text-ink",
    "#CCF541",
    "oklch(0.91 0.2 122)",
    "The satellite. Highlights on dark fields and big fills. Never text on paper.",
  ],
  [
    "Paper",
    "bg-paper text-ink ring-1 ring-border",
    "#F8F7ED",
    "oklch(0.974 0.014 105)",
    "The page. A warm white, never pure.",
  ],
] as const;

const TILES = [
  "bg-paper text-ink ring-1 ring-border",
  "bg-ink text-white",
  "bg-forest text-white",
  "bg-lime text-ink",
] as const;

const VOICE = [
  ["Sequence step 2 sends in 12 min.", "Supercharge your outreach."],
  ["Reply detected. Sequence stopped.", "Magic happens when leads reply!"],
  [
    "Prebuilt images are not published yet.",
    "Enterprise-grade and battle-tested.",
  ],
] as const;

export default function BrandPage() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <section className="mx-auto w-full max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-20">
            <h1 className="max-w-4xl text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-balance">
              A planet, a ring, and one{" "}
              <span className="serif-em text-signal">satellite.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
              Everything in a growth stack revolves around one customer, so the
              brand does too. Forest green for the system, one vivid lime riding
              it, warm paper underneath.
            </p>
          </section>

          <section
            aria-labelledby="logo"
            className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6"
          >
            <h2 id="logo" className={H2}>
              The mark
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              The planet is the customer and the ring is the work that circles
              them. The ring passes behind the planet and then in front, and the
              lime satellite always rides it. Set the name in lowercase.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TILES.map((cls) => (
                <div
                  key={cls}
                  className={cn(
                    "grid aspect-square place-items-center rounded-3xl",
                    cls,
                  )}
                >
                  <OrbitMark title="The Orbyt mark" className="size-24" />
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="grid place-items-center rounded-3xl bg-card p-12 ring-1 ring-border">
                <Wordmark className="scale-[2.2] text-ink" />
              </div>
              <div className="grid place-items-center rounded-3xl bg-ink p-12">
                <Wordmark className="scale-[2.2] text-white" />
              </div>
            </div>
            <ul className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
              {[
                ["Mark, ink", "orbyt-mark-ink.svg"],
                ["Mark, white", "orbyt-mark-white.svg"],
                ["App icon", "orbyt-app-icon.svg"],
              ].map(([label, file]) => (
                <li key={file}>
                  <a
                    href={`/brand/${file}`}
                    download
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-2 hover:bg-muted"
                  >
                    <Download className="size-4" aria-hidden />
                    {label} (SVG)
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="colour"
            className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6"
          >
            <h2 id="colour" className={H2}>
              Colour
            </h2>
            <ul className="mt-10 grid gap-4 md:grid-cols-5">
              {COLOURS.map(([name, cls, hex, oklch, use]) => (
                <li key={name} className="grid gap-3">
                  <div
                    className={cn(
                      "grid aspect-[4/3] content-end rounded-2xl p-4",
                      cls,
                    )}
                  >
                    <span className="font-heading text-2xl font-extrabold tracking-[-0.03em]">
                      {name}
                    </span>
                  </div>
                  <div className="text-sm">
                    <p className="tabular font-mono font-semibold">{hex}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {oklch}
                    </p>
                    <p className="mt-1.5 text-pretty text-muted-foreground">
                      {use}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="type"
            className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6"
          >
            <h2 id="type" className={H2}>
              Type
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl bg-card p-8 ring-1 ring-border">
                <p className="font-heading text-6xl leading-none font-extrabold tracking-[-0.04em]">
                  Aa
                </p>
                <h3 className="mt-6 font-heading text-xl font-bold tracking-[-0.02em]">
                  Bricolage Grotesque
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Headings. Heavy, tight, and with just enough personality to be
                  ours.
                </p>
              </div>
              <div className="rounded-3xl bg-card p-8 ring-1 ring-border">
                <p className="text-6xl leading-none font-semibold tracking-[-0.04em]">
                  Aa
                </p>
                <h3 className="mt-6 font-heading text-xl font-bold tracking-[-0.02em]">
                  Geist
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Reading and the whole app. Plain on purpose.
                </p>
              </div>
              <div className="rounded-3xl bg-card p-8 ring-1 ring-border">
                <p className="serif-em text-6xl leading-none">Aa</p>
                <h3 className="mt-6 font-heading text-xl font-bold tracking-[-0.02em]">
                  Instrument Serif, italic
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  One word per headline, the one that carries the idea.
                </p>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="voice"
            className="mx-auto w-full max-w-6xl px-4 pb-28 sm:px-6"
          >
            <h2 id="voice" className={H2}>
              How we write
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Say what the product does, in the words it uses on screen. Never
              claim customers, scale or compliance we do not have.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-accent p-8">
                <h3 className="font-heading text-xl font-bold tracking-[-0.02em]">
                  We say
                </h3>
                <ul className="mt-4 grid gap-3">
                  {VOICE.map(([yes]) => (
                    <li key={yes} className="text-lg">
                      {yes}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-card p-8 ring-1 ring-border">
                <h3 className="font-heading text-xl font-bold tracking-[-0.02em]">
                  We do not
                </h3>
                <ul className="mt-4 grid gap-3">
                  {VOICE.map(([, no]) => (
                    <li
                      key={no}
                      className="text-lg text-muted-foreground line-through decoration-1"
                    >
                      {no}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </ViewTransition>
  );
}
