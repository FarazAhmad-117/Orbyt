"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Inbox,
  MailOpen,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar, PageHeader, Skeleton } from "@/components/app-ui";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api, type Conversation, type MailMessage, type Page } from "@/lib/api";

type Thread = Conversation & { messages: MailMessage[] };

const when = (iso: string) => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export default function InboxPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}/inbox`;
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<"open" | "unread" | "closed">("open");
  const refresh = () =>
    qc.invalidateQueries({ queryKey: [workspaceId, "inbox"] });
  const fail = (e: Error) => toast.error(e.message);

  const params =
    filter === "unread" ? "status=open&unread=true" : `status=${filter}`;
  const list = useQuery({
    queryKey: [workspaceId, "inbox", "list", filter],
    queryFn: () =>
      api<Page<Conversation>>(`${base}/conversations?${params}&limit=50`),
    refetchInterval: 5_000, // new replies show up without a manual refresh
    refetchOnWindowFocus: true,
  });
  const thread = useQuery({
    queryKey: [workspaceId, "inbox", "thread", selected],
    queryFn: () => api<Thread>(`${base}/conversations/${selected}`),
    enabled: !!selected,
  });

  const sync = useMutation({
    mutationFn: () =>
      api<{ processed: number; errors: { error: string }[] }>(`${base}/sync`, {
        body: {},
      }),
    onSuccess: (r) => {
      toast.success(
        r.processed ? `${r.processed} new message(s)` : "No new mail",
      );
      r.errors.forEach((e) => toast.error(e.error));
      void refresh();
    },
    onError: fail,
  });
  const patch = useMutation({
    mutationFn: (body: { status?: "open" | "closed"; read?: boolean }) =>
      api(`${base}/conversations/${selected}`, { method: "PATCH", body }),
    onSuccess: () => void refresh(),
    onError: fail,
  });
  const reply = useMutation({
    mutationFn: (body: string) =>
      api(`${base}/conversations/${selected}/reply`, { body: { body } }),
    onSuccess: () => {
      toast.success("Reply sent");
      void refresh();
    },
    onError: fail,
  });

  const replyRef = useRef<HTMLTextAreaElement>(null);
  const classify = useMutation({
    mutationFn: () =>
      api<{ label: string; summary: string }>(
        `/api/w/${workspaceId}/ai/conversations/${selected}/classify`,
        { body: {} },
      ),
    onSuccess: (r) => {
      toast.success(`${r.label.replace("_", " ")}: ${r.summary}`);
      void refresh();
    },
    onError: fail,
  });
  const draft = useMutation({
    mutationFn: () =>
      api<{ draft: string }>(
        `/api/w/${workspaceId}/ai/conversations/${selected}/draft`,
        { body: {} },
      ),
    onSuccess: (r) => {
      // Never sent automatically: it lands in the reply box for a human to read and edit.
      if (replyRef.current) replyRef.current.value = r.draft;
    },
    onError: fail,
  });

  function open(c: Conversation) {
    setSelected(c.id);
    if (c.hasUnread)
      void api(`${base}/conversations/${c.id}`, {
        method: "PATCH",
        body: { read: true },
      }).then(() => refresh());
  }

  const items = list.data?.items ?? [];

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Inbox"
        description="Replies from email, SMS, WhatsApp and calls, in one place."
        actions={
          <>
            <div
              role="group"
              aria-label="Show"
              className="inline-flex rounded-lg bg-foreground/7 p-0.5"
            >
              {(["open", "unread", "closed"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`h-8 rounded-md px-3 text-sm font-semibold transition-colors ${
                    filter === f
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f[0]!.toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() => sync.mutate()}
              disabled={sync.isPending}
            >
              <RefreshCw
                className={sync.isPending ? "animate-spin" : ""}
                aria-hidden
              />
              {sync.isPending ? "Syncing…" : "Sync now"}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:h-[calc(100vh-12rem)] lg:min-h-[32rem] lg:grid-cols-[22rem_1fr]">
        <ul
          className={`content-start overflow-y-auto rounded-xl bg-card shadow-xs ring-1 ring-foreground/10 ${selected ? "hidden lg:block" : ""}`}
          aria-label="Conversations"
        >
          {list.isLoading &&
            [0, 1, 2, 3].map((i) => (
              <li key={i} className="p-3">
                <Skeleton className="h-14" />
              </li>
            ))}
          {items.map((c) => (
            <li key={c.id} className="border-t first:border-t-0">
              <button
                onClick={() => open(c)}
                aria-current={selected === c.id ? "true" : undefined}
                className={`flex w-full items-start gap-3 px-3 py-3 text-left text-sm transition-colors hover:bg-muted/70 ${
                  selected === c.id
                    ? "bg-accent shadow-[inset_3px_0_0_var(--signal)]"
                    : ""
                }`}
              >
                <Avatar
                  name={c.contactName}
                  email={c.contactEmail ?? undefined}
                />
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="flex items-center gap-2">
                    <span
                      className={`truncate ${c.hasUnread ? "font-bold" : "font-medium"}`}
                    >
                      {c.contactName || c.contactEmail || "Unknown sender"}
                    </span>
                    <span className="tabular ml-auto shrink-0 text-xs text-muted-foreground">
                      {when(c.lastMessageAt)}
                    </span>
                  </span>
                  {c.contactName && c.contactEmail && (
                    <span className="truncate text-xs text-muted-foreground">
                      {c.contactEmail}
                    </span>
                  )}
                  <span className="truncate">{c.subject}</span>
                  <span className="truncate text-muted-foreground">
                    {c.snippet}
                  </span>
                  <span className="mt-1 flex flex-wrap gap-1 empty:hidden">
                    {c.hasUnread && <Badge variant="destructive">new</Badge>}
                    {c.channel !== "email" && (
                      <Badge variant="secondary">{c.channel}</Badge>
                    )}
                    {c.aiLabel && (
                      <Badge variant="secondary">
                        {c.aiLabel.replace("_", " ")}
                      </Badge>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {list.data && items.length === 0 && (
            <li className="grid justify-items-center gap-2 px-6 py-14 text-center">
              <MailOpen className="size-7 text-muted-foreground" aria-hidden />
              <span className="font-semibold">
                {filter === "open" ? "No open conversations." : "Nothing here."}
              </span>
              <span className="text-sm text-muted-foreground">
                {filter === "unread"
                  ? "You have read everything."
                  : "Replies to your emails and messages will appear in this list."}
              </span>
            </li>
          )}
        </ul>

        <section
          className={`flex min-h-0 flex-col overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-foreground/10 ${selected ? "" : "hidden lg:flex"}`}
        >
          {!selected &&
            (list.data && items.length === 0 && filter === "open" ? (
              <div className="grid flex-1 place-content-center p-6">
                <EmptyState
                  icon={Inbox}
                  title="Your inbox is empty."
                  className="shadow-none ring-0"
                  actions={
                    <>
                      <Link
                        href={`/app/${workspaceId}/mailboxes`}
                        className={buttonVariants({ variant: "signal" })}
                      >
                        Connect a mailbox
                      </Link>
                      <Link
                        href={`/app/${workspaceId}/sequences`}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        Write a sequence
                      </Link>
                    </>
                  }
                >
                  Replies to your sequences, texts and calls arrive here, each
                  one tied to its contact.
                </EmptyState>
              </div>
            ) : (
              <div className="grid flex-1 place-content-center justify-items-center gap-2 p-10 text-center">
                <MessageSquare
                  className="size-8 text-muted-foreground"
                  aria-hidden
                />
                <p className="text-sm text-muted-foreground">
                  Select a conversation.
                </p>
              </div>
            ))}
          {selected && !thread.data && (
            <div className="grid gap-3 p-5">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          )}
          {thread.data && (
            <>
              <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Back to the list"
                  onClick={() => setSelected(null)}
                >
                  <ArrowLeft />
                </Button>
                <div className="mr-auto grid min-w-0">
                  <h2 className="truncate text-base font-bold">
                    {thread.data.subject}
                  </h2>
                  <span className="truncate text-xs text-muted-foreground">
                    {thread.data.contactName
                      ? `${thread.data.contactName} · ${thread.data.contactEmail}`
                      : thread.data.contactEmail}
                  </span>
                </div>
                {thread.data.aiLabel && (
                  <Badge
                    variant="secondary"
                    title={thread.data.aiSummary ?? undefined}
                  >
                    {thread.data.aiLabel.replace("_", " ")}
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => classify.mutate()}
                  disabled={classify.isPending}
                >
                  {classify.isPending ? "Classifying…" : "Classify"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => draft.mutate()}
                  disabled={draft.isPending}
                >
                  <Sparkles aria-hidden />
                  {draft.isPending ? "Drafting…" : "Draft with AI"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patch.mutate({
                      status:
                        thread.data!.status === "open" ? "closed" : "open",
                    })
                  }
                >
                  {thread.data.status === "open" ? "Close" : "Reopen"}
                </Button>
              </div>

              <div className="grid flex-1 content-start gap-3 overflow-y-auto bg-muted/40 p-4">
                {thread.data.messages.map((m) => (
                  <article
                    key={m.id}
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                      m.direction === "out"
                        ? "justify-self-end rounded-br-md bg-forest text-white"
                        : "rounded-bl-md bg-card ring-1 ring-foreground/10"
                    }`}
                  >
                    <div
                      className={`mb-1 flex gap-3 text-xs ${m.direction === "out" ? "text-white/70" : "text-muted-foreground"}`}
                    >
                      <span>{m.direction === "out" ? "You" : m.fromEmail}</span>
                      <span className="tabular ml-auto">
                        {new Date(m.at).toLocaleString(undefined, {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{m.bodyText}</p>
                  </article>
                ))}
              </div>

              <form
                className="grid gap-2 border-t p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const el = e.currentTarget.elements.namedItem(
                    "reply",
                  ) as HTMLTextAreaElement;
                  if (!el.value.trim()) return;
                  reply.mutate(el.value.trim(), {
                    onSuccess: () => (el.value = ""),
                  });
                }}
              >
                <Textarea
                  ref={replyRef}
                  name="reply"
                  aria-label="Reply"
                  placeholder="Write a reply…"
                  rows={3}
                  className="resize-none"
                />
                <Button
                  type="submit"
                  variant="signal"
                  className="justify-self-end"
                  disabled={reply.isPending}
                >
                  <Send aria-hidden />
                  Send reply
                </Button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
