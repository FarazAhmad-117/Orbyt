import type { ReactNode } from "react";
import { PageHero, PageShell } from "@/components/marketing";
import { Reveal } from "@/components/motion";

export type LegalSection = { title: string; body: ReactNode[] };

/** An outside link inside running text. */
export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="link-slide font-semibold text-foreground"
    >
      {children}
    </a>
  );
}

/** The shared layout of the privacy and terms pages: a headline, then numbered plain-language sections. */
export function LegalPage({
  lead,
  em,
  lede,
  updated,
  sections,
}: {
  lead: string;
  em: string;
  lede: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <PageShell>
      <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-16">
        <PageHero lead={lead} em={em} lede={lede} />
        <p className="mt-6 text-sm text-muted-foreground">
          Last updated {updated}
        </p>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
        <ol className="max-w-3xl">
          {sections.map(({ title, body }, i) => (
            <li key={title} className="border-t py-8">
              <Reveal kind="none">
                <h2 className="font-heading text-2xl font-bold tracking-[-0.02em]">
                  <span className="tabular mr-3 text-base text-signal">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {title}
                </h2>
                <div className="mt-3 grid gap-3 text-pretty text-muted-foreground">
                  {body.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
    </PageShell>
  );
}
