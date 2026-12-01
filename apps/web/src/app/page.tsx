"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, ViewTransition, type CSSProperties } from "react";
import { cn } from "cn";
import { AppWindow } from "@/components/app-window";
import { Bento } from "@/components/bento";
import { H2, SiteFooter, SiteHeader } from "@/components/marketing";
import {
  Journey,
  Preloader,
  Reveal,
  RiseWords,
  ScrollScale,
  SmoothScroll,
  useIntroReady,
} from "@/components/motion";
import { StationClock } from "@/components/station-clock";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/api";

// The route a lead takes through Orbyt, in the order it happens.
const STOPS = [
  ["Capture", "A form, a webhook or a CSV import puts someone in your CRM."],
  [
    "Reach",
    "Sequences send inside each timezone’s window from rotating, warmed-up mailboxes.",
  ],
  [
    "Reply",
    "Replies and bounces are detected, threaded and the sequence stops by itself.",
  ],
  [
    "Automate",
    "Workflows tag, assign and notify on events, webhooks or a schedule.",
  ],
  [
    "Answer",
    "AI drafts the reply from your knowledge base. You decide whether it goes out.",
  ],
  [
    "Close",
    "Deals move through your pipeline; a won deal can start what is next.",
  ],
] as const;

const TICKER = [
  "CRM",
  "Cold email",
  "Inbox",
  "Workflows",
  "Forms",
  "Chat agents",
  "SMS",
  "WhatsApp",
  "Voice",
  "AI drafts",
  "API",
  "Self-hosting",
] as const;

const enterStyle = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Home() {
  const router = useRouter();
  const session = authClient.useSession();
  const ready = useIntroReady();
  useEffect(() => {
    if (session.data) router.replace("/app");
  }, [session.data, router]);

  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex min-h-screen flex-col">
        <Preloader />
        <SmoothScroll />
        <SiteHeader />

        <main className="flex-1">
          <div data-ready={ready ? "true" : "false"}>
            <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-12 pb-14 sm:px-6 sm:pt-20 lg:grid-cols-[1fr_21rem] lg:items-center lg:gap-14">
              <div>
                <h1 className="max-w-4xl text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.94] font-extrabold tracking-[-0.012em] text-balance font-stretch-condensed">
                  <RiseWords text="Every send, reply and follow-up, on schedule." />
                </h1>
                <p
                  className="enter mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl"
                  style={enterStyle(0)}
                >
                  Orbyt is the open-source platform that runs your CRM, cold
                  email, inbox and automations on one board. You host it. You
                  own the data.
                </p>
                <div
                  className="enter mt-8 flex flex-wrap items-center gap-3"
                  style={enterStyle(1)}
                >
                  <Link
                    href="/sign-up"
                    className={buttonVariants({
                      variant: "signal",
                      size: "lg",
                    })}
                  >
                    Create an account
                  </Link>
                  <Link
                    href="/sign-in"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                    )}
                  >
                    Sign in
                  </Link>
                  <span className="text-sm text-muted-foreground">
                    Free to self-host · AGPL-3.0
                  </span>
                </div>
              </div>
              <StationClock
                className="enter hidden w-full max-w-[21rem] justify-self-end lg:block"
                style={enterStyle(2)}
              />
            </section>
          </div>

          <section
            aria-hidden
            className="ticker overflow-hidden bg-ink py-4 text-white"
          >
            <div className="ticker-track">
              {[0, 1].map((k) => (
                <ul key={k} className="flex shrink-0 items-center">
                  {TICKER.map((t) => (
                    <li
                      key={t}
                      className="flex items-center gap-8 pr-8 text-3xl font-extrabold tracking-wide whitespace-nowrap uppercase font-stretch-condensed"
                    >
                      {t}
                      <span className="size-2 rounded-[1px] bg-board-amber" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </section>

          <section className="mx-auto w-full max-w-6xl px-4 pt-20 pb-28 sm:px-6">
            <Reveal kind="none">
              <ScrollScale>
                <AppWindow />
              </ScrollScale>
            </Reveal>
          </section>

          <section
            id="line"
            className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-28 sm:px-6"
          >
            <Reveal kind="none">
              <h2 className={cn(H2, "max-w-3xl")}>
                <RiseWords text="One line from first touch to closed deal" />
              </h2>
            </Reveal>
            <Journey stops={STOPS} />
          </section>

          <section
            id="services"
            className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-28 sm:px-6"
          >
            <Reveal kind="none">
              <h2 className={cn(H2, "mb-8 max-w-3xl")}>
                <RiseWords text="What runs on it" />
              </h2>
            </Reveal>
            <Bento />
          </section>

          <section id="own" className="scroll-mt-20 bg-ink text-white">
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-24 sm:px-6 md:grid-cols-[1.1fr_1fr] md:items-center">
              <Reveal kind="none">
                <h2 className={H2}>
                  <RiseWords text="You run it. You keep it." />
                </h2>
                <p className="mt-5 max-w-xl text-lg text-pretty text-white/75">
                  No per-seat pricing and no vendor holding your contacts. Start
                  it with Docker Compose and bring your own database, mail
                  servers and AI keys.
                </p>
                <Link
                  href="/self-host"
                  className="mt-6 inline-block font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white"
                >
                  Read the self-hosting guide
                </Link>
              </Reveal>
              <Reveal i={1} className="grid gap-3">
                <pre className="rounded-md border border-white/20 bg-black/30 p-4 font-mono text-sm leading-relaxed break-all whitespace-pre-wrap">
                  <code>
                    {
                      "cp .env.example .env\ndocker compose --profile apps up -d --build"
                    }
                  </code>
                </pre>
                <p className="text-sm text-white/60">
                  Prebuilt images are not published yet, so today it builds from
                  source.
                </p>
              </Reveal>
            </div>
          </section>

          <section className="border-t-2 border-foreground">
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-6 px-4 py-20 sm:px-6">
              <Reveal kind="none" className="mr-auto max-w-xl">
                <h2 className={H2}>
                  <RiseWords text="Open a workspace" />
                </h2>
                <p className="mt-3 text-lg text-muted-foreground">
                  Create an account and you land in a ready workspace: add a
                  contact, connect a mailbox, build the first sequence.
                </p>
              </Reveal>
              <Link
                href="/sign-up"
                className={buttonVariants({ variant: "signal", size: "lg" })}
              >
                Create an account
              </Link>
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </ViewTransition>
  );
}
