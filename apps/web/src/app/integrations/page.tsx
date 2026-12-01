import {
  KeyRound,
  Mail,
  MessageSquareText,
  Phone,
  Server,
  Sparkles,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { CtaBand, H2, PageHero, PageShell } from "@/components/marketing";
import { Reveal, RiseWords } from "@/components/motion";
import { LogoGlyph } from "@/components/orbit-scene";
import { buttonVariants } from "@/components/ui/button";
import type { LogoKey } from "@/lib/logos";

export const metadata: Metadata = {
  title: "Integrations · Orbyt",
  description:
    "Mailboxes, messaging, AI models and billing connect directly. Everything else plugs in through signed webhooks and the API.",
};

interface Item {
  name: string;
  text: string;
  logo?: LogoKey;
  icon?: LucideIcon;
}

// Only what the code connects to today. Zapier, Make and n8n are reached through webhooks and the API:
// there is no Orbyt app in their directories.
const GROUPS: readonly (readonly [title: string, text: string, Item[]])[] = [
  [
    "Email",
    "Send and read replies from your own addresses.",
    [
      {
        name: "Gmail and Google Workspace",
        text: "Sign in with Google. Orbyt sends over SMTP and reads replies over IMAP.",
        logo: "gmail",
      },
      {
        name: "Microsoft 365",
        text: "Sign in with Microsoft and it works the same way.",
        icon: Mail,
      },
      {
        name: "Any other provider",
        text: "Connect with SMTP to send and IMAP to read. Passwords are stored encrypted.",
        icon: Server,
      },
    ],
  ],
  [
    "Messaging and voice",
    "Your own accounts, answered from one inbox.",
    [
      {
        name: "Twilio SMS",
        text: "Send and receive text messages. Incoming requests are checked against Twilio’s signature.",
        icon: MessageSquareText,
      },
      {
        name: "WhatsApp, through Twilio",
        text: "The same account, the same inbox.",
        logo: "whatsapp",
      },
      {
        name: "Retell",
        text: "Place voice calls from a workflow.",
        icon: Phone,
      },
    ],
  ],
  [
    "AI",
    "Bring your own key. Orbyt has no AI of its own to resell.",
    [
      {
        name: "Anthropic",
        text: "Claude models, with your key.",
        logo: "anthropic",
      },
      { name: "OpenAI", text: "GPT models, with your key.", icon: Sparkles },
      {
        name: "Google Gemini",
        text: "Gemini models, with your key.",
        logo: "googlegemini",
      },
      {
        name: "Ollama",
        text: "Models on your own hardware, with nothing leaving it.",
        logo: "ollama",
      },
    ],
  ],
  [
    "Automation and code",
    "Everything else plugs in here.",
    [
      {
        name: "Webhooks",
        text: "Signed with a secret per endpoint, so the receiver can check who sent them.",
        icon: Webhook,
      },
      {
        name: "REST API",
        text: "Everything in the app has an endpoint. API keys can be revoked at any time.",
        icon: KeyRound,
      },
      {
        name: "Zapier",
        text: "Connect through webhooks and the API.",
        logo: "zapier",
      },
      {
        name: "Make",
        text: "Connect through webhooks and the API.",
        logo: "make",
      },
      {
        name: "n8n",
        text: "Connect through webhooks and the API.",
        logo: "n8n",
      },
    ],
  ],
  [
    "Billing",
    "Optional, and only for hosted plans.",
    [
      {
        name: "Stripe",
        text: "Hosted installations take plan payments through it. A self-hosted install does not need it.",
        logo: "stripe",
      },
    ],
  ],
  [
    "What it runs on",
    "Your server, your database.",
    [
      {
        name: "PostgreSQL",
        text: "The one database. Clients are kept apart inside it with row-level security.",
        logo: "postgresql",
      },
      {
        name: "Docker",
        text: "Docker Compose starts the whole stack.",
        logo: "docker",
      },
    ],
  ],
];

export default function IntegrationsPage() {
  return (
    <PageShell>
      <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-16">
        <PageHero
          lead="Talks to the tools you already"
          em="run."
          lede="Mailboxes, messaging, AI models and billing connect directly. Anything else plugs in through signed webhooks and the API, so Zapier, Make and n8n work alongside it."
        >
          <Link
            href="/product/workflows"
            className={cn(
              buttonVariants({ variant: "signal", size: "lg" }),
              "h-12 rounded-full px-6 text-base",
            )}
          >
            See workflows
          </Link>
        </PageHero>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-20 px-4 pb-28 sm:px-6">
        {GROUPS.map(([title, text, items]) => (
          <Reveal
            key={title}
            kind="none"
            className="grid gap-8 lg:grid-cols-[1fr_2.2fr] lg:gap-16"
          >
            <div>
              <h2 className={cn(H2, "text-3xl! sm:text-4xl!")}>
                <RiseWords text={title} />
              </h2>
              <p className="mt-3 max-w-xs text-pretty text-muted-foreground">
                {text}
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map((item) => (
                <li
                  key={item.name}
                  className="flex gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/40"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-foreground">
                    {item.logo ? (
                      <LogoGlyph name={item.logo} className="size-5" />
                    ) : item.icon ? (
                      <item.icon className="size-5" aria-hidden />
                    ) : null}
                  </span>
                  <span className="grid content-start gap-1 leading-snug">
                    <span className="font-heading text-lg font-bold tracking-[-0.02em]">
                      {item.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {item.text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </section>

      <CtaBand title="Connect your first tool." />
    </PageShell>
  );
}
