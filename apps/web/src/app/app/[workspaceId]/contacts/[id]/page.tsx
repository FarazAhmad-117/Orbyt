"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "cn";
import { Avatar, Panel, Skeleton } from "@/components/app-ui";
import { useConfirm } from "@/components/dialogs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  api,
  type Activity,
  type Contact,
  type Note,
  type Page,
  type Task,
} from "@/lib/api";

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export default function ContactPage() {
  const { workspaceId, id } = useParams<{ workspaceId: string; id: string }>();
  const base = `/api/w/${workspaceId}`;
  const router = useRouter();
  const qc = useQueryClient();
  const refresh = () =>
    qc.invalidateQueries({ queryKey: [workspaceId, "contact", id] });
  const fail = (e: Error) => toast.error(e.message);
  const confirm = useConfirm();

  const contact = useQuery({
    queryKey: [workspaceId, "contact", id],
    queryFn: () => api<Contact>(`${base}/contacts/${id}`),
  });
  const notes = useQuery({
    queryKey: [workspaceId, "contact", id, "notes"],
    queryFn: () => api<Page<Note>>(`${base}/notes?contactId=${id}`),
  });
  const tasks = useQuery({
    queryKey: [workspaceId, "contact", id, "tasks"],
    queryFn: () => api<Page<Task>>(`${base}/tasks?contactId=${id}`),
  });
  const timeline = useQuery({
    queryKey: [workspaceId, "contact", id, "timeline"],
    queryFn: () => api<Page<Activity>>(`${base}/timeline?contactId=${id}`),
  });

  const save = useMutation({
    mutationFn: (body: object) =>
      api(`${base}/contacts/${id}`, { method: "PATCH", body }),
    onSuccess: () => {
      toast.success("Saved");
      void refresh();
    },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => api(`${base}/contacts/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      // The list is cached, so it must be refreshed before we navigate back to it.
      await qc.invalidateQueries({ queryKey: [workspaceId, "contacts"] });
      router.push(`/app/${workspaceId}/contacts`);
    },
    onError: fail,
  });
  const addNote = useMutation({
    mutationFn: (body: string) =>
      api(`${base}/notes`, { body: { body, contactId: id } }),
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: [workspaceId, "contact", id] }),
    onError: fail,
  });
  const addTask = useMutation({
    mutationFn: (title: string) =>
      api(`${base}/tasks`, { body: { title, contactId: id } }),
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: [workspaceId, "contact", id] }),
    onError: fail,
  });
  const toggleTask = useMutation({
    mutationFn: (t: Task) =>
      api(`${base}/tasks/${t.id}`, {
        method: "PATCH",
        body: { done: !t.doneAt },
      }),
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: [workspaceId, "contact", id] }),
    onError: fail,
  });

  if (contact.isLoading)
    return (
      <div className="grid gap-6" aria-busy>
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  if (!contact.data) return <p>Contact not found.</p>;
  const c = contact.data;
  const openTasks = tasks.data?.items.filter((t) => !t.doneAt).length ?? 0;

  return (
    <div className="grid gap-6">
      <Link
        href={`/app/${workspaceId}/contacts`}
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Contacts
      </Link>

      <header className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl bg-card p-5 shadow-xs ring-1 ring-foreground/10">
        <Avatar name={c.name} email={c.email} className="size-16 text-xl" />
        <div className="mr-auto grid min-w-0 gap-1.5">
          <h1 className="truncate">{c.name || c.email}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {c.name && <span className="truncate">{c.email}</span>}
            {c.source && (
              <span className="rounded-sm bg-foreground/6 px-1.5 py-0.5 font-mono text-xs">
                {c.source}
              </span>
            )}
            <span>Added {new Date(c.createdAt).toLocaleDateString()}</span>
          </p>
          {c.tags.length > 0 && (
            <span className="flex flex-wrap gap-1">
              {c.tags.map((t) => (
                <Badge key={t.id} variant="secondary" className="rounded-full">
                  {t.name}
                </Badge>
              ))}
            </span>
          )}
        </div>
        <Button
          variant="outline"
          className="text-destructive hover:text-destructive"
          onClick={async () => {
            const ok = await confirm({
              title: "Delete this contact?",
              description: `${c.name || c.email} and their notes, tasks and history will be removed. This cannot be undone.`,
              confirmLabel: "Delete contact",
              destructive: true,
            });
            if (ok) remove.mutate();
          }}
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid gap-6">
          <Panel title="Details">
            <form
              key={c.id + (c.name ?? "")}
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                save.mutate({
                  name: String(f.get("name")) || null,
                  phone: String(f.get("phone")) || null,
                  source: String(f.get("source")) || null,
                  tags: String(f.get("tags"))
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
                });
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="d-email">Email</Label>
                <Input id="d-email" value={c.email} disabled readOnly />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="d-name">Name</Label>
                <Input id="d-name" name="name" defaultValue={c.name ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="d-phone">Phone</Label>
                <Input id="d-phone" name="phone" defaultValue={c.phone ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="d-source">Source</Label>
                <Input
                  id="d-source"
                  name="source"
                  defaultValue={c.source ?? ""}
                />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="d-tags">Tags (comma separated)</Label>
                <Input
                  id="d-tags"
                  name="tags"
                  defaultValue={c.tags.map((t) => t.name).join(", ")}
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="signal"
                  disabled={save.isPending}
                >
                  Save changes
                </Button>
              </div>
            </form>
          </Panel>

          <Panel title="Notes">
            <form
              className="grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const el = e.currentTarget.elements.namedItem(
                  "note",
                ) as HTMLTextAreaElement;
                if (el.value.trim()) addNote.mutate(el.value.trim());
                el.value = "";
              }}
            >
              <Textarea
                name="note"
                aria-label="New note"
                placeholder="Write a note…"
              />
              <Button type="submit" size="sm" className="justify-self-start">
                Add note
              </Button>
            </form>
            {notes.data?.items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nothing written down yet. A line about where you met helps the
                next person who opens this page.
              </p>
            )}
            <ul className="grid gap-2">
              {notes.data?.items.map((n) => (
                <li
                  key={n.id}
                  className="grid gap-1 rounded-lg bg-muted/60 p-3"
                >
                  <p className="text-sm whitespace-pre-wrap">{n.body}</p>
                  <time
                    dateTime={n.createdAt}
                    className="text-xs text-muted-foreground"
                  >
                    {when(n.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            title="Tasks"
            action={
              openTasks > 0 && (
                <span className="tabular text-muted-foreground">
                  {openTasks} open
                </span>
              )
            }
          >
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const el = e.currentTarget.elements.namedItem(
                  "task",
                ) as HTMLInputElement;
                if (el.value.trim()) addTask.mutate(el.value.trim());
                el.value = "";
              }}
            >
              <Input
                name="task"
                aria-label="New task"
                placeholder="Follow up…"
              />
              <Button type="submit" size="sm" className="h-8">
                Add
              </Button>
            </form>
            {tasks.data?.items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No follow-ups. Add one and it also shows on the Tasks page.
              </p>
            )}
            <ul className="grid">
              {tasks.data?.items.map((t) => (
                <li key={t.id} className="border-t first:border-t-0">
                  <label className="flex cursor-pointer items-center gap-3 py-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={!!t.doneAt}
                      onChange={() => toggleTask.mutate(t)}
                      className="size-4.5 shrink-0 cursor-pointer rounded accent-[var(--signal)]"
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1",
                        t.doneAt && "text-muted-foreground line-through",
                      )}
                    >
                      {t.title}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel title="Timeline">
          {timeline.data?.items.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Everything that happens with this contact shows up here.
            </p>
          )}
          {/* A rail with a dot per event, like a flight log. */}
          <ol className="relative ml-1.5 grid gap-4 border-l border-dashed border-foreground/25 pl-5">
            {timeline.data?.items.map((a) => (
              <li key={a.id} className="relative grid gap-0.5">
                <span
                  aria-hidden
                  className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-card bg-signal"
                />
                <span className="font-mono text-sm font-medium">{a.type}</span>
                <time
                  dateTime={a.createdAt}
                  className="text-xs text-muted-foreground"
                >
                  {when(a.createdAt)}
                </time>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  );
}
