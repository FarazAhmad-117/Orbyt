import { Check, Star } from "lucide-react";
import Link from "next/link";
import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import { cn } from "cn";
import { LogoWall } from "@/components/logo-wall";
import {
  Bullets,
  H2,
  REPO_URL,
  SiteFooter,
  SiteHeader,
} from "@/components/marketing";
import {
  Reveal,
  RiseWords,
  ScrollScale,
  SmoothScroll,
} from "@/components/motion";
import { OrbitScene } from "@/components/orbit-scene";
import { ProductShot } from "@/components/product-shot";
import { RedirectIfSignedIn } from "@/components/redirect-if-signed-in";
import { buttonVariants } from "@/components/ui/button";
import { DraftVignette, SequenceVignette } from "@/components/vignettes";

const SHOT = { width: 2880, height: 1800 } as const;
const step = (i: number) => ({ "--i": i }) as CSSProperties;

const FACTS = [
  "Open source, AGPL-3.0",
  "Clients isolated in the database",
  "Bring your own AI keys",
  "Self-host with Docker Compose",
] as const;

interface Row {
  title: string;
  body: string;
  points: readonly string[];
  media: ReactNode;
  /** "stack": a wide screen gets the full width under the text. "side": a smaller picture sits beside it. */
  layout: "stack" | "side";
  /** Side rows only: picture on the left. */
  flip?: boolean;
}

// Each row says one thing the product does, then shows it. Every point is something the code does today.
const ROWS: Row[] = [
  {
    title: "A sub-account for every client.",
    body: "Give each client their own contacts, deals, mailboxes and settings. You see all of them from one agency view, with each client’s numbers on its card. They only ever see their own.",
    points: [
      "Isolated in the database with row-level security, not just hidden in the interface",
      "Create, rename and delete from one screen",
      "Switch client in one click, and always know which one you are in",
    ],
    layout: "stack",
    media: (
      <ProductShot
        src="/shots/agency.png"
        alt="The agency view: a card for each client sub-account with its contacts, open deals and pipeline value"
        wash="lime"
        width={2368}
        height={1280}
      />
    ),
  },
  {
    title: "Cold email that stops when they reply.",
    body: "Sequences send inside each person’s own timezone window, from rotating mailboxes. The moment a reply or a bounce arrives, the rest of the sequence stops and a task is waiting for you.",
    points: [
      "Daily and hourly limits per mailbox, with a warm-up ramp",
      "SPF, DKIM and DMARC checks before you send",
      "Replies and bounces detected and threaded for you",
    ],
    layout: "side",
    flip: true,
    media: <SequenceVignette />,
  },
  {
    title: "Every deal on one board.",
    body: "Drag deals between stages, search and filter, or flip to a list. Contacts, tasks and notes sit on the same record, so nothing lives in a spreadsheet.",
    points: [
      "Pipelines with your own stages",
      "Tags, custom fields, CSV import and export",
      "Tasks that workflows create for you",
    ],
    layout: "stack",
    media: (
      <ProductShot
        src="/shots/deals.png"
        alt="The deals board with a card in each pipeline stage and the total value of every stage"
        wash="ink"
        width={2368}
        height={1280}
      />
    ),
  },
  {
    title: "Automations you can read.",
    body: "Build a workflow on a canvas. Start from an event, a webhook or a schedule, then branch, tag, notify, call an API or ask an AI. Start from a template and change what you need.",
    points: [
      "Templates for the follow-ups everyone writes",
      "A run history that shows what each step did",
      "Webhook triggers for anything outside Orbyt",
    ],
    layout: "side",
    media: (
      <ProductShot
        src="/shots/workflow.png"
        alt="The workflow canvas: a reply arrives, is tagged, then branches on whether the person sounds interested into a task or a wait and a note"
        wash="forest"
        width={890}
        height={896}
      />
    ),
  },
  {
    title: "Replies drafted. Decisions yours.",
    body: "Connect your own AI key and point it at your documents. Orbyt classifies incoming messages and drafts replies, and a person reads every draft before it goes out.",
    points: [
      "Anthropic, OpenAI, Gemini or a self-hosted Ollama",
      "Chat agents that answer from your knowledge base, on your own site",
      "Your key, with a monthly usage cap you set",
    ],
    layout: "side",
    flip: true,
    media: <DraftVignette />,
  },
];

const ALSO = [
  [
    "Forms",
    "Capture leads from any website. Every submission becomes a tagged contact.",
  ],
  [
    "SMS, WhatsApp and voice",
    "Twilio and Retell channels, answered from the same inbox.",
  ],
  ["Custom fields and tags", "Shape the CRM around each client’s business."],
  [
    "API keys and webhooks",
    "Every event is signed, and everything in the app has an endpoint.",
  ],
  [
    "GoHighLevel import",
    "Bring contacts and opportunities across from your CSV exports.",
  ],
  [
    "Teams and invitations",
    "Admins and members per sub-account, with invite links.",
  ],
] as const;

const FAQ = [
  [
    "Is Orbyt free?",
    "The software is. The code is AGPL-3.0 and runs on your own server at no cost. You pay for that server, your mail provider and your AI keys. See pricing for the optional extras.",
  ],
  [
    "Do you host it for me?",
    "Not today. You run it yourself with Docker Compose, which is why your data stays with you. The self-hosting guide walks through it.",
  ],
  [
    "How are my clients kept apart?",
    "Every sub-account’s data is separated in the database itself with row-level security. A bug in the interface cannot show one client another client’s records.",
  ],
  [
    "Can I move over from GoHighLevel?",
    "Yes. Import contacts and opportunities from your GoHighLevel CSV exports. Running an import twice does not create duplicates.",
  ],
  [
    "Will my emails land in the inbox?",
    "Orbyt checks your DNS records, spaces sends out and warms mailboxes up, which is what you control. No tool can promise inbox placement, and we will not.",
  ],
] as const;

export default function Home() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex min-h-screen flex-col">
        <RedirectIfSignedIn />
        <SmoothScroll />
        <SiteHeader />

        <main className="flex-1">
          {/* data-ready starts the headline rise and the settle-in as soon as the page paints. */}
          <div data-ready="true">
            <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-10 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-6">
              <div>
                <h1 className="max-w-2xl text-[clamp(3rem,7vw,5.75rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-balance">
                  <RiseWords text="Keep every lead in" />
                  <span className="rise">
                    <span style={step(4)}>
                      <span className="serif-em text-signal">orbit.</span>
                    </span>
                  </span>
                </h1>
                <p
                  className="enter mt-6 max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl"
                  style={step(0)}
                >
                  Orbyt is the open-source growth platform: a CRM, cold email,
                  one inbox, visual workflows and AI agents, with a sub-account
                  for every client. You host it, so the data stays yours.
                </p>
                <div
                  className="enter mt-8 flex flex-wrap items-center gap-3"
                  style={step(1)}
                >
                  <Link
                    href="/sign-up"
                    className={cn(
                      buttonVariants({ variant: "signal", size: "lg" }),
                      "h-12 rounded-full px-6 text-base",
                    )}
                  >
                    Create an account
                  </Link>
                  <Link
                    href="/self-host"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-12 rounded-full px-6 text-base",
                    )}
                  >
                    Self-host it
                  </Link>
                </div>
                <ul
                  className="enter mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
                  style={step(2)}
                >
                  {FACTS.map((f) => (
                    <li key={f} className="flex items-center gap-1.5">
                      <Check
                        className="size-4 text-signal"
                        strokeWidth={3}
                        aria-hidden
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="enter" style={step(2)}>
                <OrbitScene />
              </div>
            </section>
          </div>

          <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
            <Reveal kind="none">
              <ScrollScale>
                <ProductShot
                  src="/shots/dashboard.png"
                  alt="The Orbyt dashboard for one client: contacts, open pipeline, tasks due, a setup checklist and recent activity"
                  wash="forest"
                  priority
                  {...SHOT}
                />
              </ScrollScale>
            </Reveal>
          </section>

          <section
            id="product"
            className="mx-auto grid w-full max-w-6xl scroll-mt-24 gap-24 px-4 pb-28 sm:px-6"
          >
            {ROWS.map((row) =>
              row.layout === "stack" ? (
                <Reveal key={row.title} kind="none" className="grid gap-10">
                  <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
                    <h2 className={cn(H2, "max-w-md")}>
                      <RiseWords text={row.title} />
                    </h2>
                    <div>
                      <p className="max-w-lg text-lg text-pretty text-muted-foreground">
                        {row.body}
                      </p>
                      <Bullets points={row.points} />
                    </div>
                  </div>
                  {row.media}
                </Reveal>
              ) : (
                <Reveal
                  key={row.title}
                  kind="none"
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                >
                  <div className={cn(row.flip && "lg:order-2")}>
                    <h2 className={cn(H2, "max-w-md")}>
                      <RiseWords text={row.title} />
                    </h2>
                    <p className="mt-5 max-w-md text-lg text-pretty text-muted-foreground">
                      {row.body}
                    </p>
                    <Bullets points={row.points} />
                  </div>
                  <div className={cn(row.flip && "lg:order-1")}>
                    {row.media}
                  </div>
                </Reveal>
              ),
            )}
          </section>

          <section
            id="integrations"
            className="scroll-mt-24 border-y bg-card py-20"
          >
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
              <Reveal kind="none">
                <h2 className={cn(H2, "max-w-2xl")}>
                  <RiseWords text="Talks to the tools you already run." />
                </h2>
                <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
                  Mailboxes, messaging, AI models and billing connect directly.
                  Anything else plugs in through webhooks and the API, so
                  Zapier, Make and n8n work alongside it.
                </p>
              </Reveal>
            </div>
            <div className="mt-12">
              <LogoWall />
            </div>
          </section>

          <section className="mx-auto w-full max-w-6xl px-4 py-28 sm:px-6">
            <Reveal kind="none">
              <h2 className={cn(H2, "max-w-xl")}>
                <RiseWords text="And the rest of the box." />
              </h2>
            </Reveal>
            <dl className="mt-12 grid gap-x-16 md:grid-cols-2">
              {ALSO.map(([name, text]) => (
                <div
                  key={name}
                  className="grid gap-1 border-t py-5 transition-colors hover:bg-accent/60 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <dt className="font-heading text-lg font-bold tracking-[-0.02em]">
                    {name}
                  </dt>
                  <dd className="text-muted-foreground">{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="own" className="px-3 sm:px-6">
            <div className="mx-auto grid w-full max-w-6xl gap-10 overflow-hidden rounded-[2rem] bg-forest p-8 text-white sm:rounded-[2.75rem] sm:p-14 md:grid-cols-[1.1fr_1fr] md:items-center">
              <Reveal kind="none">
                <h2 className={H2}>
                  <RiseWords text="Yours to run." />{" "}
                  <span className="serif-em text-lime">Yours to keep.</span>
                </h2>
                <p className="mt-5 max-w-xl text-lg text-pretty text-white/80">
                  No per-seat pricing and no vendor holding your contacts. Start
                  it with Docker Compose and bring your own database, mail
                  servers and AI keys.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/self-host"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-12 rounded-full bg-lime px-6 text-base text-ink hover:bg-lime/90",
                    )}
                  >
                    Read the self-hosting guide
                  </Link>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-semibold hover:bg-white/10"
                  >
                    <Star className="size-4" aria-hidden />
                    Star on GitHub
                  </a>
                </div>
              </Reveal>
              <Reveal i={1} className="grid gap-3">
                <pre className="rounded-2xl bg-ink p-5 font-mono text-sm leading-relaxed break-all whitespace-pre-wrap text-white/90">
                  <code>
                    <span className="text-white/50">$ </span>
                    {"cp .env.example .env\n"}
                    <span className="text-white/50">$ </span>
                    {"docker compose --profile apps up -d --build"}
                  </code>
                </pre>
                <p className="text-sm text-white/65">
                  Prebuilt images are not published yet, so today it builds from
                  source.
                </p>
              </Reveal>
            </div>
          </section>

          <section className="mx-auto w-full max-w-3xl px-4 py-28 sm:px-6">
            <Reveal kind="none">
              <h2 className={H2}>
                <RiseWords text="Questions people ask." />
              </h2>
            </Reveal>
            <div className="mt-10 divide-y border-y">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center gap-4 font-heading text-lg font-bold tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
                    {q}
                    <span
                      aria-hidden
                      className="ml-auto grid size-7 shrink-0 place-items-center rounded-full border text-lg leading-none transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="px-3 pb-24 sm:px-6">
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-8 rounded-[2rem] bg-lime p-8 text-ink sm:rounded-[2.75rem] sm:p-14">
              <Reveal kind="none" className="mr-auto max-w-xl">
                <h2 className={H2}>
                  <RiseWords text="Open your first orbit." />
                </h2>
                <p className="mt-3 text-lg text-ink/75">
                  Create an account and you land in a ready workspace: add a
                  contact, connect a mailbox, build the first sequence.
                </p>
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
        </main>

        <SiteFooter />
      </div>
    </ViewTransition>
  );
}
