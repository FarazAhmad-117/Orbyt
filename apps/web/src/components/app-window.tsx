import { Wordmark } from "@/components/brand";
import { DepartureBoard } from "@/components/departure-board";
import { Badge } from "@/components/ui/badge";

// A labelled sample of the signed-in "Today" screen: the real navigation, a services table and the
// departure board. The numbers are illustrative; nothing here is a customer or a measurement.
const NAV = [
  "Today",
  "Contacts",
  "Deals",
  "Tasks",
  "Inbox",
  "Sequences",
  "Mailboxes",
  "Forms",
  "Workflows",
  "Knowledge",
] as const;

const SERVICES = [
  ["Mailboxes", "ok", "Running", "3", "3 mailboxes connected."],
  ["Sequences", "ok", "Sending", "2", "2 sequences active."],
  ["Inbox", "warn", "4 unread", "4", "4 open conversations."],
  ["Workflows", "ok", "Running", "5", "5 workflows active."],
  ["Forms", "secondary", "None live", "0", "Capture leads from your website."],
] as const;

export function AppWindow() {
  return (
    <section
      aria-label="Sample workspace"
      className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/20 shadow-[0_48px_80px_-48px_oklch(0.19_0.012_255/0.55)]"
    >
      <div className="flex items-center gap-3 border-b border-border bg-muted px-4 py-2.5">
        <span className="tabular rounded-sm bg-card px-2.5 py-1 text-xs text-muted-foreground ring-1 ring-foreground/10">
          your-orbyt.example/app
        </span>
        <span className="ml-auto rounded-sm border border-foreground/40 px-1.5 py-0.5 text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase">
          Sample data
        </span>
      </div>
      <div className="grid md:grid-cols-[13.5rem_1fr]">
        <aside className="hidden bg-ink p-4 text-white md:block">
          <Wordmark className="mb-5 text-white" />
          <ul className="grid gap-0.5 text-sm font-medium">
            {NAV.map((item, i) => (
              <li
                key={item}
                className={`flex items-center justify-between rounded-md px-3 py-2 ${
                  i === 0 ? "bg-white font-semibold text-ink" : "text-white/75"
                }`}
              >
                {item}
                {i === 0 && (
                  <span
                    aria-hidden
                    className="size-1.5 rounded-[1px] bg-signal"
                  />
                )}
              </li>
            ))}
          </ul>
        </aside>
        <div className="grid min-w-0 content-start gap-6 p-4 sm:p-6">
          <div>
            <h3 className="text-4xl leading-none font-extrabold tracking-[-0.02em] font-stretch-condensed">
              Today
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Default workspace
            </p>
          </div>
          <div>
            <div
              className="grid grid-cols-[1fr_auto_2.5rem] gap-4 border-b-2 border-foreground pb-2 text-[0.72rem] font-bold tracking-[0.06em] text-muted-foreground uppercase sm:grid-cols-[9rem_9rem_3rem_1fr]"
              aria-hidden
            >
              <span>Service</span>
              <span>Status</span>
              <span className="text-right">Count</span>
              <span className="hidden sm:block">What is happening</span>
            </div>
            <ul>
              {SERVICES.map(([name, tone, status, count, detail]) => (
                <li
                  key={name}
                  className="grid grid-cols-[1fr_auto_2.5rem] items-center gap-4 border-b border-border py-2.5 text-sm sm:grid-cols-[9rem_9rem_3rem_1fr]"
                >
                  <span className="font-semibold">{name}</span>
                  <Badge variant={tone}>{status}</Badge>
                  <span className="tabular text-right font-bold">{count}</span>
                  <span className="hidden text-muted-foreground sm:block">
                    {detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <DepartureBoard />
        </div>
      </div>
    </section>
  );
}
