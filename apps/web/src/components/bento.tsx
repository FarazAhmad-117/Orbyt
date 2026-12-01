import { InboxSample } from "@/components/inbox-sample";
import { Reveal } from "@/components/motion";
import { Badge } from "@/components/ui/badge";

// "What runs on it": each tile shows its service working, with sample content (labelled where it
// stands in for real data). Sizes differ on purpose; the inbox tile is the widest because replies
// are where the day is spent.

const TILE =
  "grid h-full content-start gap-5 rounded-xl bg-card p-6 ring-1 ring-foreground/15 sm:p-7";
const TITLE =
  "text-3xl leading-none font-extrabold tracking-[-0.02em] font-stretch-condensed";
const SAMPLE =
  "rounded-sm border border-foreground/40 px-1.5 py-0.5 text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase";

// Working hours (9 to 17) on a shared UTC axis, so the stagger between time zones is visible.
const WINDOWS = [
  ["Lisbon", 9, 17],
  ["New York", 14, 22],
  ["Singapore", 1, 9],
] as const;

const CONTACTS = [
  ["M. Okafor", "Interested", "ok"],
  ["J. Lindqvist", "Not now", "secondary"],
  ["A. Moreau", "New", "warn"],
] as const;

const ALSO = [
  [
    "Forms and chat",
    "Paste-in lead forms with a spam trap, and a chat agent that answers from your knowledge base.",
  ],
  [
    "SMS, WhatsApp and voice",
    "Twilio and Retell, in the same inbox, with STOP and START handled.",
  ],
  [
    "Agencies",
    "Client workspaces isolated by Postgres row-level security, with roles and invitations.",
  ],
  [
    "Self-hosting",
    "One API, one web app, one Postgres. Backups, health checks and Prometheus metrics included.",
  ],
] as const;

export function Bento() {
  return (
    <div className="grid gap-4 md:grid-cols-12">
      <Reveal className="md:col-span-7" i={0}>
        <article className={TILE}>
          <div className="flex items-start gap-3">
            <h3 className={TITLE}>Cold email</h3>
            <span className={`${SAMPLE} ml-auto`}>Sample data</span>
          </div>
          <p className="max-w-lg text-pretty text-muted-foreground">
            Sequences send inside each time zone’s working hours, from rotating,
            warmed-up mailboxes, and stop by themselves when someone replies.
          </p>
          <div aria-label="Working-hour windows by time zone" role="img">
            <div className="relative ml-24 h-5 text-[0.7rem] font-semibold text-muted-foreground">
              {[0, 6, 12, 18, 24].map((h) => (
                <span
                  key={h}
                  className="tabular absolute -translate-x-1/2"
                  style={{ left: `${(h / 24) * 100}%` }}
                >
                  {String(h).padStart(2, "0")}
                </span>
              ))}
            </div>
            {WINDOWS.map(([city, from, to]) => (
              <div key={city} className="flex items-center gap-4 py-1.5">
                <span className="w-20 shrink-0 text-sm font-semibold">
                  {city}
                </span>
                <div className="relative h-7 flex-1 rounded-sm bg-muted">
                  {[6, 12, 18].map((h) => (
                    <span
                      key={h}
                      className="absolute inset-y-0 w-px bg-border"
                      style={{ left: `${(h / 24) * 100}%` }}
                    />
                  ))}
                  <span
                    className="absolute inset-y-0 rounded-sm bg-foreground"
                    style={{
                      left: `${(from / 24) * 100}%`,
                      width: `${((to - from) / 24) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="tabular text-sm text-muted-foreground">
            Times in UTC. Warm-up ramp: day 4, limit 18 a day.
          </p>
        </article>
      </Reveal>

      <Reveal className="md:col-span-5" i={1}>
        <article className={TILE}>
          <h3 className={TITLE}>Workflows</h3>
          <p className="text-pretty text-muted-foreground">
            A canvas for automations that survive restarts and can be replayed.
          </p>
          <svg
            viewBox="0 0 400 200"
            role="img"
            aria-label="A workflow: when a reply is detected, check if interested, then create a task or tag the contact"
            className="w-full font-semibold"
          >
            <g fill="none" stroke="var(--foreground)" strokeWidth="2">
              <path d="M118 100H150" />
              <path d="M250 100H266V42H282" />
              <path d="M250 100H266V158H282" />
            </g>
            <rect
              x="8"
              y="76"
              width="110"
              height="48"
              rx="4"
              fill="var(--foreground)"
            />
            <text
              x="63"
              y="97"
              textAnchor="middle"
              fontSize="13"
              fill="var(--background)"
            >
              Reply
            </text>
            <text
              x="63"
              y="114"
              textAnchor="middle"
              fontSize="13"
              fill="var(--background)"
            >
              detected
            </text>
            <rect
              x="150"
              y="76"
              width="100"
              height="48"
              rx="4"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            <text
              x="200"
              y="105"
              textAnchor="middle"
              fontSize="13"
              fill="var(--foreground)"
            >
              Interested?
            </text>
            <rect
              x="282"
              y="18"
              width="110"
              height="48"
              rx="4"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            <text
              x="337"
              y="47"
              textAnchor="middle"
              fontSize="13"
              fill="var(--foreground)"
            >
              Create task
            </text>
            <rect
              x="282"
              y="134"
              width="110"
              height="48"
              rx="4"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            <text
              x="337"
              y="163"
              textAnchor="middle"
              fontSize="13"
              fill="var(--foreground)"
            >
              Tag: not now
            </text>
            <text
              x="258"
              y="60"
              textAnchor="end"
              fontSize="11"
              fill="var(--muted-foreground)"
            >
              yes
            </text>
            <text
              x="258"
              y="150"
              textAnchor="end"
              fontSize="11"
              fill="var(--muted-foreground)"
            >
              no
            </text>
            <rect x="8" y="76" width="9" height="9" fill="var(--signal)" />
          </svg>
        </article>
      </Reveal>

      <Reveal className="md:col-span-12" i={0}>
        <InboxSample />
      </Reveal>

      <Reveal className="md:col-span-5" i={0}>
        <article className={TILE}>
          <div className="flex items-start gap-3">
            <h3 className={TITLE}>CRM</h3>
            <span className={`${SAMPLE} ml-auto`}>Sample data</span>
          </div>
          <p className="text-pretty text-muted-foreground">
            Contacts, companies, pipelines, deals, tasks and a timeline of
            everything that happened.
          </p>
          <ul>
            {CONTACTS.map(([name, tag, tone]) => (
              <li
                key={name}
                className="flex items-center gap-3 border-t border-border py-2.5 text-sm"
              >
                <span className="font-semibold">{name}</span>
                <Badge variant={tone} className="ml-auto">
                  {tag}
                </Badge>
              </li>
            ))}
          </ul>
        </article>
      </Reveal>

      <Reveal className="md:col-span-7" i={1}>
        <article className={TILE}>
          <h3 className={TITLE}>And in the same box</h3>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {ALSO.map(([name, body]) => (
              <div key={name} className="border-t border-border py-3">
                <dt className="font-bold">{name}</dt>
                <dd className="mt-1 text-sm text-pretty text-muted-foreground">
                  {body}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </Reveal>
    </div>
  );
}
