import { Ban, Check, ListChecks, Reply, Sparkles } from "lucide-react";
import { SampleNote, WASH } from "@/components/product-shot";

// Two moments that a screenshot of a table cannot show. Built from the app's own tokens and labelled as samples.

const FRAME = "rounded-[1.75rem] p-4 sm:rounded-[2.25rem] sm:p-8";

/** A sequence running, a reply landing, and the rest of it stopping by itself. */
export function SequenceVignette() {
  return (
    <figure>
      <div className={`${FRAME} ${WASH.lime}`}>
        <div className="mx-auto max-w-md rounded-2xl bg-card p-5 shadow-[0_34px_60px_-30px_rgb(0_0_0/0.5)] ring-1 ring-black/10">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-extrabold tracking-[-0.02em]">
              Intro: agencies
            </h3>
            <span className="ml-auto rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">
              Stopped
            </span>
          </div>
          <ol className="mt-5 grid gap-0 text-sm">
            <li className="relative grid grid-cols-[2rem_1fr] gap-3 pb-5">
              <span className="grid size-8 place-items-center rounded-full bg-signal text-signal-foreground">
                <Check className="size-4" aria-hidden />
              </span>
              <span className="grid gap-0.5">
                <b>Email 1 sent</b>
                <span className="text-muted-foreground">
                  “Quick question about Northwind” · Mon 09:02, in Maya’s
                  timezone
                </span>
              </span>
            </li>
            <li className="relative -mx-3 mb-2 grid grid-cols-[2rem_1fr] gap-3 rounded-xl bg-accent p-3">
              <span className="grid size-8 place-items-center rounded-full bg-ink text-lime">
                <Reply className="size-4" aria-hidden />
              </span>
              <span className="grid gap-0.5">
                <b>Maya Chen replied</b>
                <span className="text-muted-foreground">
                  Tue 10:41 · detected in the inbox, sequence stopped
                </span>
              </span>
            </li>
            <li className="grid grid-cols-[2rem_1fr] gap-3 py-3 text-muted-foreground">
              <span className="grid size-8 place-items-center rounded-full border border-dashed">
                <Ban className="size-4" aria-hidden />
              </span>
              <span className="grid gap-0.5">
                <span className="line-through decoration-1">
                  Email 2 · follow-up in the same thread
                </span>
                <span>Cancelled. Email 3 cancelled too.</span>
              </span>
            </li>
            <li className="grid grid-cols-[2rem_1fr] gap-3 pt-2">
              <span className="grid size-8 place-items-center rounded-full bg-secondary">
                <ListChecks className="size-4" aria-hidden />
              </span>
              <span className="grid gap-0.5">
                <b>Task created</b>
                <span className="text-muted-foreground">
                  Call Maya · due today, by a workflow
                </span>
              </span>
            </li>
          </ol>
        </div>
      </div>
      <SampleNote />
    </figure>
  );
}

/** A reply in the inbox, and an AI draft waiting for a person to decide. */
export function DraftVignette() {
  return (
    <figure>
      <div className={`${FRAME} ${WASH.forest}`}>
        <div className="mx-auto grid max-w-md gap-3">
          <div className="rounded-2xl bg-card p-4 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.5)] ring-1 ring-black/10">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-forest text-xs font-bold text-lime">
                MC
              </span>
              <span className="grid leading-tight">
                <b className="text-sm">Maya Chen</b>
                <span className="text-xs text-muted-foreground">
                  Re: Quick question about Northwind
                </span>
              </span>
            </div>
            <p className="mt-3 text-sm">
              Interesting. Do you work with dental clinics, and what would setup
              look like?
            </p>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-signal/50 bg-card p-4 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.5)]">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-signal">
              <Sparkles className="size-3.5" aria-hidden />
              Draft from your knowledge base
            </p>
            <p className="mt-2 text-sm">
              Hi Maya, yes. Each clinic gets its own sub-account with its own
              mailbox and pipeline, so setup is one afternoon per location. I
              can walk you through it Thursday if that suits.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border px-3 py-1 text-xs font-semibold">
                Edit
              </span>
              <span className="rounded-full bg-signal px-3 py-1 text-xs font-semibold text-signal-foreground">
                Send reply
              </span>
              <span className="ml-auto text-xs text-muted-foreground">
                Nothing sends until you do
              </span>
            </div>
          </div>
        </div>
      </div>
      <SampleNote />
    </figure>
  );
}
