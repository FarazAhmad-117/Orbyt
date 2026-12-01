"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, PartyPopper } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { PageHeader, Skeleton } from "@/components/app-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type Page, type Task } from "@/lib/api";

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const short = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

type Group = "Overdue" | "Today" | "Upcoming" | "No date";
const GROUPS: Group[] = ["Overdue", "Today", "Upcoming", "No date"];

function groupOf(t: Task): Group {
  if (!t.dueAt) return "No date";
  const due = day(new Date(t.dueAt)).getTime();
  const today = day(new Date()).getTime();
  return due < today ? "Overdue" : due === today ? "Today" : "Upcoming";
}

export default function TasksPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const qc = useQueryClient();
  const params = useSearchParams();
  const refresh = () => qc.invalidateQueries({ queryKey: [workspaceId] });
  const fail = (e: Error) => toast.error(e.message);

  const open = useQuery({
    queryKey: [workspaceId, "tasks", "open"],
    queryFn: () => api<Page<Task>>(`${base}/tasks?done=false&limit=100`),
  });
  const add = useMutation({
    mutationFn: (body: { title: string; dueAt?: string }) =>
      api(`${base}/tasks`, { body }),
    onSuccess: () => void refresh(),
    onError: fail,
  });
  const complete = useMutation({
    mutationFn: (id: string) =>
      api(`${base}/tasks/${id}`, { method: "PATCH", body: { done: true } }),
    onSuccess: () => void refresh(),
    onError: fail,
  });

  const items = [...(open.data?.items ?? [])].sort(
    (a, b) =>
      (a.dueAt ? new Date(a.dueAt).getTime() : Infinity) -
      (b.dueAt ? new Date(b.dueAt).getTime() : Infinity),
  );

  return (
    <div className="grid max-w-3xl gap-6">
      <PageHeader
        title="Tasks"
        description={
          open.data
            ? `${items.length} open · what you or a workflow set up to follow up`
            : undefined
        }
      />
      <form
        className="flex flex-wrap gap-2 rounded-xl bg-card p-3 shadow-xs ring-1 ring-foreground/10"
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget.elements;
          const title = f.namedItem("title") as HTMLInputElement;
          const due = f.namedItem("due") as HTMLInputElement;
          if (!title.value.trim()) return;
          add.mutate({
            title: title.value.trim(),
            // End of the working day, in the viewer's own time zone.
            dueAt: due.value
              ? new Date(`${due.value}T17:00:00`).toISOString()
              : undefined,
          });
          title.value = "";
          due.value = "";
        }}
      >
        <Input
          name="title"
          aria-label="New task"
          placeholder="Add a task…"
          autoFocus={params.get("new") === "1"}
          className="h-10 min-w-48 flex-1 border-transparent bg-transparent shadow-none focus-visible:bg-background"
        />
        <label className="relative flex items-center">
          <CalendarDays
            className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
            aria-hidden
          />
          <Input
            name="due"
            type="date"
            aria-label="Due date"
            className="h-10 w-44 pl-8"
          />
        </label>
        <Button type="submit" variant="signal" className="h-10">
          Add
        </Button>
      </form>

      {open.isLoading ? (
        <div className="grid gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-12 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-input bg-card px-6 py-12 text-center">
          <PartyPopper className="size-8 text-muted-foreground" aria-hidden />
          <p className="text-xl font-extrabold tracking-[-0.01em] font-stretch-condensed">
            Nothing to do.
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add a task above, or let a workflow create follow-ups for you when
            someone replies.
          </p>
        </div>
      ) : (
        GROUPS.map((g) => {
          const list = items.filter((t) => groupOf(t) === g);
          if (!list.length) return null;
          return (
            <section key={g} className="grid gap-2" aria-label={g}>
              <h2
                className={`text-xs font-bold tracking-[0.08em] uppercase ${g === "Overdue" ? "text-destructive" : "text-muted-foreground"}`}
              >
                {g} · <span className="tabular">{list.length}</span>
              </h2>
              <ul className="overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-foreground/10">
                {list.map((t) => (
                  <li
                    key={t.id}
                    className="group flex items-center gap-3 border-t px-4 py-3 text-sm transition-colors first:border-t-0 hover:bg-muted/60"
                  >
                    <input
                      type="checkbox"
                      aria-label={`Complete ${t.title}`}
                      onChange={() => complete.mutate(t.id)}
                      className="size-4.5 shrink-0 cursor-pointer rounded accent-[var(--signal)]"
                    />
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {t.title}
                    </span>
                    {t.dueAt && (
                      <span
                        className={`tabular shrink-0 text-xs ${g === "Overdue" ? "font-semibold text-destructive" : "text-muted-foreground"}`}
                      >
                        {short(t.dueAt)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
