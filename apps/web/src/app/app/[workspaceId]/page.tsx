"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import {
  ArrowRight,
  Check,
  CircleDollarSign,
  Inbox,
  ListChecks,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Avatar,
  PageHeader,
  Panel,
  Skeleton,
  StatCard,
} from "@/components/app-ui";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  api,
  authClient,
  money,
  type Activity,
  type Contact,
  type Conversation,
  type Deal,
  type Mailbox,
  type Page,
  type Pipeline,
  type Sequence,
  type Task,
  type Workspace,
} from "@/lib/api";
import type { Workflow } from "@/lib/workflow";

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

const greeting = () => {
  const h = new Date().getHours();
  return h < 5
    ? "Working late"
    : h < 12
      ? "Good morning"
      : h < 18
        ? "Good afternoon"
        : "Good evening";
};

// "email.replied" -> "Email replied": the event names the API emits, read as plain words.
const humanize = (type: string) => {
  const s = type.replace(/[._]/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const whatItWas = (a: Activity) => {
  for (const k of ["email", "title", "name", "subject"])
    if (typeof a.data[k] === "string" && a.data[k]) return String(a.data[k]);
  return "";
};
const ago = (iso: string) => {
  const m = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 60_000),
  );
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
};

const startOfTomorrow = () => {
  const d = new Date();
  d.setHours(24, 0, 0, 0);
  return d.getTime();
};

const PANEL_LINK =
  "font-semibold underline decoration-border underline-offset-4 hover:decoration-signal";

export default function DashboardPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const here = `/app/${workspaceId}`;
  const key = (k: string) => [workspaceId, "dashboard", k];
  const session = authClient.useSession();
  // Fixed at first render so "overdue" cannot change between renders.
  const [now] = useState(() => Date.now());

  const workspaces = useQuery({
    queryKey: ["workspaces"],
    queryFn: () => api<Workspace[]>("/api/me/workspaces"),
  });
  const contacts = useQuery({
    queryKey: key("contacts"),
    queryFn: () => api<Page<Contact>>(`${base}/contacts?limit=100`),
  });
  const pipelines = useQuery({
    queryKey: key("pipelines"),
    queryFn: () => api<Pipeline[]>(`${base}/pipelines`),
  });
  const deals = useQuery({
    queryKey: key("deals"),
    queryFn: () => api<Page<Deal>>(`${base}/deals?limit=200`),
  });
  const tasks = useQuery({
    queryKey: key("tasks"),
    queryFn: () => api<Page<Task>>(`${base}/tasks?done=false&limit=100`),
  });
  const inbox = useQuery({
    queryKey: key("inbox"),
    queryFn: () =>
      api<Page<Conversation>>(
        `${base}/inbox/conversations?status=open&limit=50`,
      ),
  });
  const mailboxes = useQuery({
    queryKey: key("mailboxes"),
    queryFn: () => api<Mailbox[]>(`${base}/mailboxes`),
  });
  const sequences = useQuery({
    queryKey: key("sequences"),
    queryFn: () => api<Sequence[]>(`${base}/sequences`),
  });
  const workflows = useQuery({
    queryKey: key("workflows"),
    queryFn: () => api<Workflow[]>(`${base}/workflows`),
  });
  const forms = useQuery({
    queryKey: key("forms"),
    queryFn: () => api<{ status: string }[]>(`${base}/forms`),
  });
  const feed = useQuery({
    queryKey: key("feed"),
    queryFn: () => api<Page<Activity>>(`${base}/timeline?limit=8`),
    refetchInterval: 15_000,
  });

  const workspace = workspaces.data?.find((w) => w.id === workspaceId);
  const firstName = session.data?.user.name?.trim().split(/\s+/)[0];

  // ── Numbers ──
  const contactCount = contacts.data?.items.length ?? 0;
  const allDeals = deals.data?.items ?? [];
  const openDeals = allDeals.filter((d) => d.status === "open");
  const wonDeals = allDeals.filter((d) => d.status === "won");
  const openValue = openDeals.reduce((s, d) => s + d.valueCents, 0);
  const wonValue = wonDeals.reduce((s, d) => s + d.valueCents, 0);
  const currency = allDeals[0]?.currency ?? "USD";
  const openTasks = tasks.data?.items ?? [];
  const dueSoon = openTasks.filter(
    (t) => t.dueAt && new Date(t.dueAt).getTime() < startOfTomorrow(),
  );
  const conversations = inbox.data?.items ?? [];
  const unread = conversations.filter((c) => c.hasUnread).length;

  // ── Setup: what a new workspace still needs before it can send ──
  const boxes = mailboxes.data ?? [];
  const failing = boxes.filter((m) => m.status === "error").length;
  const seqs = sequences.data ?? [];
  const wfs = workflows.data ?? [];
  const frms = forms.data ?? [];
  const steps = [
    {
      done: boxes.length > 0,
      title: "Connect a mailbox",
      body: "Sequences send from your own address.",
      href: `${here}/mailboxes`,
      cta: "Connect",
    },
    {
      done: contactCount > 0,
      title: "Add your first contact",
      body: "Type one in, import a CSV, or collect them with a form.",
      href: `${here}/contacts?new=1`,
      cta: "Add",
    },
    {
      done: seqs.length > 0,
      title: "Write a sequence",
      body: "A few emails that stop by themselves when someone replies.",
      href: `${here}/sequences`,
      cta: "Start",
    },
    {
      done: wfs.length > 0,
      title: "Automate a follow-up",
      body: "Start from a template: tag replies, create tasks, notify you.",
      href: `${here}/workflows`,
      cta: "Browse templates",
    },
    {
      done: frms.length > 0,
      title: "Capture leads from your site",
      body: "Paste a form into your website and contacts arrive here.",
      href: `${here}/forms`,
      cta: "Create form",
    },
  ];
  const stepsDone = steps.filter((s) => s.done).length;
  const loadingSetup = [mailboxes, contacts, sequences, workflows, forms].some(
    (q) => q.isLoading,
  );

  // ── Pipeline snapshot ──
  const pipeline = pipelines.data?.[0];
  const stages = pipeline
    ? [...pipeline.stages].sort((a, b) => a.position - b.position)
    : [];
  const inPipeline = openDeals.filter((d) => d.pipelineId === pipeline?.id);
  const stageRows = stages.map((s) => {
    const ds = inPipeline.filter((d) => d.stageId === s.id);
    return {
      id: s.id,
      name: s.name,
      count: ds.length,
      value: ds.reduce((sum, d) => sum + d.valueCents, 0),
    };
  });
  const byValue = stageRows.some((s) => s.value > 0);
  const maxStage = Math.max(
    1,
    ...stageRows.map((s) => (byValue ? s.value : s.count)),
  );

  const upcoming = [...openTasks]
    .sort(
      (a, b) =>
        (a.dueAt ? new Date(a.dueAt).getTime() : Infinity) -
        (b.dueAt ? new Date(b.dueAt).getTime() : Infinity),
    )
    .slice(0, 5);
  const events = feed.data?.items ?? [];

  const activeSeq = seqs.filter((s) => s.status === "active").length;
  const activeWf = wfs.filter((w) => w.status === "active").length;
  const activeForms = frms.filter((f) => f.status === "active").length;
  const health: {
    name: string;
    tone: "ok" | "warn" | "destructive" | "secondary";
    status: string;
    href: string;
  }[] = [
    {
      name: "Mailboxes",
      href: `${here}/mailboxes`,
      tone: boxes.length === 0 ? "warn" : failing ? "destructive" : "ok",
      status:
        boxes.length === 0
          ? "Not set up"
          : failing
            ? `${failing} failing`
            : `${boxes.length} connected`,
    },
    {
      name: "Sequences",
      href: `${here}/sequences`,
      tone: activeSeq ? "ok" : "secondary",
      status: activeSeq ? `${activeSeq} sending` : "None running",
    },
    {
      name: "Workflows",
      href: `${here}/workflows`,
      tone: activeWf ? "ok" : "secondary",
      status: activeWf ? `${activeWf} running` : "None running",
    },
    {
      name: "Forms",
      href: `${here}/forms`,
      tone: activeForms ? "ok" : "secondary",
      status: activeForms ? "Collecting" : "None live",
    },
  ];

  return (
    <div className="grid gap-6">
      <PageHeader
        title={`${greeting()}${firstName ? `, ${firstName}` : ""}`}
        description={`${workspace?.name ?? "Your workspace"} · ${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}`}
        actions={
          <Link
            href={`${here}/contacts?new=1`}
            className={buttonVariants({ variant: "signal" })}
          >
            Add contact
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="People"
          icon={Users}
          href={`${here}/contacts`}
          value={
            contacts.isLoading
              ? "–"
              : `${contactCount}${contacts.data?.nextCursor ? "+" : ""}`
          }
          hint={contactCount === 0 ? "None added yet" : "in this workspace"}
        />
        <StatCard
          label="Open pipeline"
          icon={CircleDollarSign}
          tone="ok"
          href={`${here}/deals`}
          value={deals.isLoading ? "–" : money(openValue, currency)}
          hint={
            wonValue
              ? `${money(wonValue, currency)} won`
              : `${openDeals.length} in progress`
          }
        />
        <StatCard
          label="To do today"
          icon={ListChecks}
          tone="warn"
          href={`${here}/tasks`}
          value={tasks.isLoading ? "–" : dueSoon.length}
          hint={`${openTasks.length} open in total`}
        />
        <StatCard
          label="Unread replies"
          icon={Inbox}
          tone="signal"
          href={`${here}/inbox`}
          value={inbox.isLoading ? "–" : unread}
          hint={plural(conversations.length, "open conversation")}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          {loadingSetup ? (
            <Skeleton className="h-64 rounded-xl" />
          ) : (
            stepsDone < steps.length && (
              // Dark and lime on purpose: this is the one thing a new workspace should do first.
              <section className="relative overflow-hidden rounded-xl bg-forest p-5 text-white shadow-xs sm:p-6">
                <div
                  aria-hidden
                  className="orbit pointer-events-none absolute -top-20 -right-20 size-64"
                >
                  {[100, 64].map((size, i) => (
                    <div
                      key={size}
                      className="absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2"
                      style={{ width: `${size}%` }}
                    >
                      <div
                        className="orbit-ring size-full rounded-full border border-dashed border-white/20"
                        style={
                          {
                            "--orbit-time": `${50 + i * 30}s`,
                            animationDirection: i ? "reverse" : undefined,
                          } as CSSProperties
                        }
                      >
                        <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="relative flex items-center gap-3">
                  <h2 className="text-lg leading-none font-extrabold tracking-[-0.01em] font-stretch-condensed">
                    Get ready to send
                  </h2>
                  <span className="tabular ml-auto text-sm text-white/70">
                    {stepsDone} of {steps.length} done
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={steps.length}
                  aria-valuenow={stepsDone}
                  aria-label="Setup progress"
                  className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/15"
                >
                  <div
                    className="h-full rounded-full bg-lime transition-[width] duration-700 ease-out"
                    style={{ width: `${(stepsDone / steps.length) * 100}%` }}
                  />
                </div>
                <ul className="relative -mx-2 mt-3">
                  {steps.map((s) => (
                    <li key={s.title}>
                      <Link
                        href={s.href}
                        // Named by its title; the description is a hint, not part of the link's name.
                        aria-label={s.title}
                        className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/10"
                      >
                        <span
                          aria-hidden
                          className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                            s.done
                              ? "border-lime bg-lime text-ink"
                              : "border-white/40 group-hover:border-white"
                          }`}
                        >
                          {s.done && (
                            <Check className="size-3.5" strokeWidth={3} />
                          )}
                        </span>
                        <span className="grid min-w-0 flex-1">
                          <span
                            className={`text-sm font-semibold ${s.done ? "text-white/55 line-through" : ""}`}
                          >
                            {s.title}
                            {s.done && <span className="sr-only"> (done)</span>}
                          </span>
                          {!s.done && (
                            <span className="text-sm text-white/70">
                              {s.body}
                            </span>
                          )}
                        </span>
                        {!s.done && (
                          <span className="hidden items-center gap-1 text-sm font-semibold text-lime sm:inline-flex">
                            {s.cta}
                            <ArrowRight
                              className="size-3.5 transition-transform group-hover:translate-x-0.5"
                              aria-hidden
                            />
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          )}

          <Panel
            title="Pipeline"
            action={
              <Link href={`${here}/deals`} className={PANEL_LINK}>
                Open board
              </Link>
            }
          >
            {deals.isLoading || pipelines.isLoading ? (
              <Skeleton className="h-32" />
            ) : !pipeline || stageRows.every((s) => s.count === 0) ? (
              <p className="py-2 text-sm text-muted-foreground">
                Nothing in the pipeline yet. Add a deal and it shows up here by
                stage, with its value.
              </p>
            ) : (
              <ul className="grid gap-3">
                {stageRows.map((s, i) => (
                  <li
                    key={s.id}
                    className="grid grid-cols-[6.5rem_1fr_8.5rem] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr_9rem]"
                  >
                    <span className="truncate font-medium">{s.name}</span>
                    <span
                      className="h-2.5 overflow-hidden rounded-full bg-foreground/8"
                      aria-hidden
                    >
                      {/* Deeper green the further a deal has travelled. */}
                      <span
                        className="block h-full rounded-full bg-signal transition-[width] duration-700 ease-out"
                        style={{
                          width: `${((byValue ? s.value : s.count) / maxStage) * 100}%`,
                          opacity: 0.4 + (0.6 * (i + 1)) / stageRows.length,
                        }}
                      />
                    </span>
                    <span className="tabular text-right text-muted-foreground">
                      {s.count} · {money(s.value, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Latest conversations"
            action={
              <Link href={`${here}/inbox`} className={PANEL_LINK}>
                Open inbox
              </Link>
            }
          >
            {inbox.isLoading ? (
              <Skeleton className="h-32" />
            ) : conversations.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">
                No open conversations. Replies to your emails and texts land
                here, in one inbox.
              </p>
            ) : (
              <ul className="-mx-2">
                {conversations.slice(0, 5).map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`${here}/inbox`}
                      className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted"
                    >
                      <Avatar
                        name={c.contactName}
                        email={c.contactEmail ?? undefined}
                      />
                      <span className="grid min-w-0 flex-1">
                        <span
                          className={`truncate text-sm ${c.hasUnread ? "font-bold" : "font-medium"}`}
                        >
                          {c.contactName || c.contactEmail || "Unknown sender"}
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · {c.subject}
                          </span>
                        </span>
                        <span className="truncate text-sm text-muted-foreground">
                          {c.snippet}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1 text-xs text-muted-foreground">
                        {ago(c.lastMessageAt)}
                        {c.hasUnread && (
                          <Badge variant="destructive">Unread</Badge>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="grid gap-6">
          <Panel
            title="Up next"
            action={
              <Link href={`${here}/tasks`} className={PANEL_LINK}>
                All tasks
              </Link>
            }
          >
            {tasks.isLoading ? (
              <Skeleton className="h-24" />
            ) : upcoming.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">
                You are all caught up. Tasks you add, or that a workflow
                creates, are listed here by due date.
              </p>
            ) : (
              <ul className="grid gap-1">
                {upcoming.map((t) => {
                  const overdue = t.dueAt && new Date(t.dueAt).getTime() < now;
                  return (
                    <li
                      key={t.id}
                      className="flex items-center gap-2 rounded-lg py-1.5 text-sm"
                    >
                      <span
                        aria-hidden
                        className={`size-2 shrink-0 rounded-full ${overdue ? "bg-destructive" : "bg-foreground/25"}`}
                      />
                      <span className="min-w-0 flex-1 truncate">{t.title}</span>
                      {t.dueAt && (
                        <span
                          className={`tabular shrink-0 text-xs ${overdue ? "font-semibold text-destructive" : "text-muted-foreground"}`}
                        >
                          {overdue && "Overdue · "}
                          {new Date(t.dueAt).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="Status">
            <ul className="grid">
              {health.map((h) => (
                <li key={h.name}>
                  <Link
                    href={h.href}
                    className="group flex items-center gap-3 rounded-lg py-2 text-sm"
                  >
                    <span className="font-medium group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                      {h.name}
                    </span>
                    <Badge variant={h.tone} className="ml-auto">
                      {h.status}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Recent activity">
            {feed.isLoading ? (
              <Skeleton className="h-32" />
            ) : events.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">
                Nothing yet. Contacts added, emails sent, replies and workflow
                runs appear here as they happen.
              </p>
            ) : (
              <ol className="grid gap-3">
                {events.map((a) => (
                  <li
                    key={a.id}
                    className="grid grid-cols-[auto_1fr_auto] items-start gap-x-3 text-sm"
                  >
                    <span
                      aria-hidden
                      className="mt-1.5 size-2 rounded-full bg-signal"
                    />
                    <span className="min-w-0">
                      <span className="font-medium">{humanize(a.type)}</span>
                      {whatItWas(a) && (
                        <span className="block truncate text-muted-foreground">
                          {whatItWas(a)}
                        </span>
                      )}
                    </span>
                    <span className="tabular shrink-0 text-xs text-muted-foreground">
                      {ago(a.createdAt)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
