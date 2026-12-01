import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { CtaBand, H2, PageHero, PageShell } from "@/components/marketing";
import { Reveal, RiseWords } from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Move from GoHighLevel · Orbyt",
  description:
    "Export your contacts and opportunities from GoHighLevel as CSV and import them into an Orbyt sub-account. Running it twice creates no duplicates.",
};

const STEPS = [
  [
    "Export from GoHighLevel",
    "Export Contacts (with the Email column) and Opportunities as CSV files.",
  ],
  [
    "Make a sub-account",
    "Create one Orbyt sub-account for each GoHighLevel sub-account you are moving.",
  ],
  [
    "Import",
    "In Settings, open Data and tags, then upload the contacts file first and the opportunities file second.",
  ],
  [
    "Rebuild the automations",
    "Start from the workflow templates and change what you need. Automations cannot be exported.",
  ],
] as const;

// Taken from apps/api/src/import/ghl.ts and ghl.controller.ts.
const ACROSS = [
  "Contacts: name, email, phone, company and tags, with the source set to GoHighLevel",
  "Opportunities, which become deals attached to the contact with the same email",
  "Up to 10,000 rows in each file",
  "Safe to run again: contacts are merged by email and opportunities already there are skipped",
] as const;

const NOT_ACROSS = [
  "Workflows. GoHighLevel has no export for them, so you rebuild them from templates",
  "Funnels, websites and calendars. Orbyt has forms you can paste into any site, not a site or funnel builder",
  "Anything beyond contacts and opportunities, such as message history",
] as const;

function List({
  title,
  items,
  yes,
}: {
  title: string;
  items: readonly string[];
  yes?: boolean;
}) {
  const Icon = yes ? Check : Minus;
  return (
    <div className="rounded-[1.75rem] border bg-card p-7 sm:p-9">
      <h3 className="font-heading text-2xl font-extrabold tracking-[-0.03em]">
        {title}
      </h3>
      <ul className="mt-6 grid gap-4">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-[0.95rem] text-pretty">
            <span
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                yes
                  ? "bg-signal text-signal-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              <Icon className="size-3" strokeWidth={3} aria-hidden />
            </span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SwitchPage() {
  return (
    <PageShell>
      <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-16">
        <PageHero
          lead="Move from GoHighLevel and keep your"
          em="data."
          lede="Export your contacts and opportunities as CSV and import them into an Orbyt sub-account. Run it twice and nothing is duplicated."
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
            href="/product/agencies"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 rounded-full px-6 text-base",
            )}
          >
            How sub-accounts work
          </Link>
        </PageHero>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
        <Reveal kind="none">
          <h2 className={cn(H2, "max-w-xl")}>
            <RiseWords text="Four steps." />
          </h2>
        </Reveal>
        <ol className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t pt-5">
              <Reveal i={i}>
                <span className="font-heading text-sm font-bold text-signal tabular-nums">
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">
                  {title}
                </h3>
                <p className="mt-2 text-muted-foreground">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y bg-card py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <Reveal kind="none">
            <h2 className={cn(H2, "max-w-2xl")}>
              <RiseWords text="What comes across, and what does not." />
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <Reveal kind="none">
              <List title="Comes across" items={ACROSS} yes />
            </Reveal>
            <Reveal kind="none" i={1}>
              <List title="Does not" items={NOT_ACROSS} />
            </Reveal>
          </div>
          <div className="mt-8 max-w-3xl rounded-2xl bg-accent p-6">
            <p className="font-heading text-lg font-bold tracking-[-0.02em]">
              Orbyt is not a copy of GoHighLevel.
            </p>
            <p className="mt-1.5 text-pretty text-muted-foreground">
              It covers the CRM, cold email, inbox, workflows and AI side, with
              a sub-account per client, and you host it yourself. Look at the
              product pages first and check it does what you need.
            </p>
          </div>
        </div>
      </section>

      <CtaBand title="Bring your contacts across." />
    </PageShell>
  );
}
