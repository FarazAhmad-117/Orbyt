import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import {
  CtaBand,
  H2,
  PageHero,
  PageShell,
  REPO_URL,
} from "@/components/marketing";
import { Reveal, RiseWords } from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Security · Orbyt",
  description:
    "How Orbyt keeps one client’s data away from another’s, and what it does with secrets, API keys and webhooks.",
};

// Each line is taken from the code: apps/api/src (secrets.ts, apikeys.ts, webhooks.service.ts, ssrf.ts,
// invitations.controller.ts) and packages/db/drizzle (the row-level security migrations).
const POINTS = [
  [
    "Clients kept apart in the database",
    "Tables that hold client data use PostgreSQL row-level security, enforced on every query. A bug in the interface cannot show one sub-account another’s records.",
  ],
  [
    "Mailbox secrets are encrypted",
    "Passwords and tokens are stored with AES-256-GCM. Set your own key with ORBYT_ENCRYPTION_KEY in production. If you do not, the key is derived from your auth secret, so keep that one stable.",
  ],
  [
    "API keys are shown once",
    "Only a SHA-256 hash is stored. A revoked key stops working at once.",
  ],
  [
    "Webhooks are signed",
    "Every delivery carries an HMAC-SHA256 signature and a timestamp, so receivers can verify the sender and reject old requests.",
  ],
  [
    "Incoming requests are checked",
    "Twilio calls are verified against Twilio’s own signature before anything is stored.",
  ],
  [
    "Outbound requests are fenced in",
    "Workflow HTTP steps and AI endpoints cannot reach loopback, private or link-local addresses unless the operator turns that on.",
  ],
  [
    "Invitations are tied to an address",
    "An invite link only works for the email address it was sent to.",
  ],
  [
    "Sign-in and audit, with a licence",
    "OpenID Connect sign-in and an audit log are part of the licensed tier. Everything above is in the free build.",
  ],
] as const;

export default function SecurityPage() {
  return (
    <PageShell>
      <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-16">
        <PageHero
          lead="Built so one client never sees"
          em="another."
          lede="Orbyt holds other people’s customers, so the boundaries are drawn in the database and the code, and you can read both."
        >
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "signal", size: "lg" }),
              "h-12 rounded-full px-6 text-base",
            )}
          >
            Read the code
          </a>
          <Link
            href="/self-host"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 rounded-full px-6 text-base",
            )}
          >
            Self-host it
          </Link>
        </PageHero>
      </section>

      <section className="border-y bg-card py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <Reveal kind="none">
            <h2 className={cn(H2, "max-w-xl")}>
              <RiseWords text="What it does." />
            </h2>
          </Reveal>
          <dl className="mt-12 grid gap-x-16 md:grid-cols-2">
            {POINTS.map(([name, text]) => (
              <div key={name} className="grid gap-2 border-t py-6">
                <dt className="font-heading text-xl font-bold tracking-[-0.02em]">
                  {name}
                </dt>
                <dd className="text-pretty text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <div className="max-w-3xl rounded-2xl bg-accent p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em]">
            What we cannot claim yet.
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            Orbyt holds no security certification and has no independent audit
            to point to. The code is open so you can check it yourself. To
            report a problem, follow the security policy in the repository, and
            please do not open a public issue.
          </p>
          <a
            href={`${REPO_URL}/blob/main/SECURITY.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-slide mt-4 inline-block font-semibold"
          >
            Security policy
          </a>
        </div>
      </section>

      <CtaBand title="Run it where you trust it." />
    </PageShell>
  );
}
