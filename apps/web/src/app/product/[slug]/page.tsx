import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "cn";
import { CtaBand, H2, PageHero, PageShell } from "@/components/marketing";
import { Reveal, RiseWords, ScrollScale } from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";
import { CONTENT } from "../pages";
import { PRODUCT } from "../menu";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCT.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = PRODUCT.find((p) => p.slug === slug);
  const content = CONTENT[slug];
  if (!page || !content) return {};
  return { title: `${page.name} · Orbyt`, description: content.lede };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const page = PRODUCT.find((p) => p.slug === slug);
  const c = CONTENT[slug];
  if (!page || !c) notFound();

  return (
    <PageShell>
      <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-16">
        <div
          className={cn(
            "grid gap-10",
            !c.wide && "lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14",
          )}
        >
          <PageHero lead={c.lead} em={c.em} lede={c.lede}>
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
          </PageHero>
          {!c.wide && <Reveal kind="none">{c.media}</Reveal>}
        </div>
        {c.wide && (
          <Reveal kind="none" className="mt-14">
            <ScrollScale>{c.media}</ScrollScale>
          </Reveal>
        )}
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
        <Reveal kind="none">
          <h2 className={cn(H2, "max-w-xl")}>
            <RiseWords text="How it works." />
          </h2>
        </Reveal>
        <ol className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {c.steps.map(([title, text], i) => (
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
            <h2 className={cn(H2, "max-w-xl")}>
              <RiseWords text="What is inside." />
            </h2>
          </Reveal>
          <dl className="mt-12 grid gap-x-16 md:grid-cols-2">
            {c.features.map(([name, text]) => (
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
          {c.note && (
            <div className="mt-12 max-w-3xl rounded-2xl bg-accent p-6">
              <p className="font-heading text-lg font-bold tracking-[-0.02em]">
                {c.note[0]}
              </p>
              <p className="mt-1.5 text-pretty text-muted-foreground">
                {c.note[1]}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <Reveal kind="none">
          <h2 className={cn(H2, "max-w-xl")}>
            <RiseWords text="Keep going." />
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {c.related.map((rel) => {
            const r = PRODUCT.find((p) => p.slug === rel);
            if (!r) return null;
            return (
              <Link
                key={rel}
                href={`/product/${rel}`}
                className="group flex items-center gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/40"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-signal">
                  <r.icon className="size-5" aria-hidden />
                </span>
                <span className="grid leading-snug">
                  <span className="font-heading text-lg font-bold tracking-[-0.02em]">
                    {r.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {r.blurb}
                  </span>
                </span>
                <ArrowRight
                  className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            );
          })}
        </div>
      </section>

      <CtaBand title={c.closing} />
    </PageShell>
  );
}
