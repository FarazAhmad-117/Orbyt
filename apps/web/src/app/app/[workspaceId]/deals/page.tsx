"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Handshake,
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { PageHeader, Skeleton } from "@/components/app-ui";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Picker } from "@/components/ui/picker";
import { api, money, type Deal, type Page, type Pipeline } from "@/lib/api";

export default function DealsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState<"board" | "list">("board");
  const refresh = () =>
    qc.invalidateQueries({ queryKey: [workspaceId, "deals"] });
  const fail = (e: Error) => toast.error(e.message);

  const pipelines = useQuery({
    queryKey: [workspaceId, "deals", "pipelines"],
    queryFn: () => api<Pipeline[]>(`${base}/pipelines`),
  });
  const pipeline =
    pipelines.data?.find((p) => p.id === selected) ?? pipelines.data?.[0];
  const dealsKey = [workspaceId, "deals", "list", pipeline?.id];
  const deals = useQuery({
    queryKey: dealsKey,
    queryFn: () =>
      api<Page<Deal>>(`${base}/deals?pipelineId=${pipeline!.id}&limit=200`),
    enabled: !!pipeline,
  });

  const createPipeline = useMutation({
    mutationFn: () =>
      api(`${base}/pipelines`, {
        body: {
          name: "Sales",
          stages: ["Lead", "Qualified", "Proposal", "Closed"],
        },
      }),
    onSuccess: () => void refresh(),
    onError: fail,
  });
  const addDeal = useMutation({
    mutationFn: (body: { title: string; valueCents: number }) =>
      api(`${base}/deals`, { body: { ...body, pipelineId: pipeline!.id } }),
    onSuccess: () => void refresh(),
    onError: fail,
  });
  // The card jumps to its new column straight away; the server answer replaces the guess.
  const move = useMutation({
    mutationFn: (v: { id: string; stageId: string }) =>
      api(`${base}/deals/${v.id}/move`, { body: { stageId: v.stageId } }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: dealsKey });
      const prev = qc.getQueryData<Page<Deal>>(dealsKey);
      if (prev)
        qc.setQueryData<Page<Deal>>(dealsKey, {
          ...prev,
          items: prev.items.map((d) =>
            d.id === v.id ? { ...d, stageId: v.stageId } : d,
          ),
        });
      return { prev };
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(dealsKey, ctx.prev);
      fail(e);
    },
    onSettled: () => void refresh(),
  });
  const setStatus = useMutation({
    mutationFn: (v: { id: string; status: Deal["status"] }) =>
      api(`${base}/deals/${v.id}`, {
        method: "PATCH",
        body: { status: v.status },
      }),
    onSuccess: () => void refresh(),
    onError: fail,
  });

  if (pipelines.isLoading)
    return (
      <div className="mx-auto grid max-w-7xl gap-4">
        <Skeleton className="h-9 w-40" />
        <div className="grid gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  if (!pipeline)
    return (
      <div className="mx-auto grid max-w-7xl gap-6">
        <PageHeader
          title="Deals"
          description="Track every opportunity from first hello to signed."
        />
        <EmptyState
          icon={Handshake}
          className="rounded-xl"
          title="You have no pipeline yet."
          actions={
            <Button variant="signal" onClick={() => createPipeline.mutate()}>
              Create a default sales pipeline
            </Button>
          }
        >
          A pipeline is the set of stages a deal moves through. We will start
          you with Lead, Qualified, Proposal and Closed. You can rename them
          later.
        </EmptyState>
      </div>
    );

  const stages = [...pipeline.stages].sort((a, b) => a.position - b.position);
  const items = deals.data?.items ?? [];
  const open = items.filter((d) => d.status === "open");
  const won = items.filter((d) => d.status === "won");
  const sum = (ds: Deal[]) => ds.reduce((s, d) => s + d.valueCents, 0);
  const lost = items.filter((d) => d.status === "lost");
  const currency = items[0]?.currency ?? "USD";
  // Each stage is a step deeper into the pipeline, so each gets a deeper green.
  const shade = (i: number) => 0.4 + (0.6 * (i + 1)) / stages.length;
  const openTotal = sum(open);
  const counts: Record<string, number> = {
    all: items.length,
    open: open.length,
    won: won.length,
    lost: lost.length,
  };
  // The search and status filter shape the board and the list; the totals above stay for every deal.
  const visible = items.filter(
    (d) =>
      (statusFilter === "all" || d.status === statusFilter) &&
      d.title.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Deals"
        description={`${pipeline.name} pipeline · drag a card to another stage, or use the arrows.`}
        actions={
          <>
            {pipelines.data!.length > 1 && (
              <Picker
                aria-label="Pipeline"
                className="w-48"
                value={pipeline.id}
                onValueChange={setSelected}
                options={pipelines.data!.map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
              />
            )}
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                addDeal.mutate({
                  title: String(f.get("title")),
                  valueCents: Math.round(Number(f.get("value") || 0) * 100),
                });
                e.currentTarget.reset();
              }}
            >
              <Input
                name="title"
                aria-label="Deal title"
                placeholder="New deal"
                required
                className="w-44"
              />
              <Input
                name="value"
                aria-label="Deal value"
                type="number"
                min="0"
                step="0.01"
                placeholder="Value"
                className="w-28"
              />
              <Button
                type="submit"
                variant="signal"
                disabled={addDeal.isPending}
              >
                <Plus aria-hidden />
                Add deal
              </Button>
            </form>
          </>
        }
      />

      {/* Dark and lime like the dashboard: the pipeline's totals first, then where the open value sits. */}
      <section
        aria-label="Pipeline totals"
        className="relative overflow-hidden rounded-xl bg-forest p-5 text-white shadow-xs sm:p-6"
      >
        <div
          aria-hidden
          className="orbit pointer-events-none absolute -top-24 -right-16 size-72"
        >
          <div
            className="orbit-ring size-full rounded-full border border-dashed border-white/15"
            style={{ "--orbit-time": "70s" } as CSSProperties}
          >
            <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime" />
          </div>
        </div>
        <dl className="relative grid gap-5 sm:grid-cols-3">
          {(
            [
              [
                "Open value",
                money(openTotal, currency),
                `${open.length} in progress`,
                true,
              ],
              ["Won", money(sum(won), currency), `${won.length} closed`, false],
              [
                "Average size",
                money(
                  items.length ? Math.round(sum(items) / items.length) : 0,
                  currency,
                ),
                "across every deal",
                false,
              ],
            ] as const
          ).map(([label, value, hint, lead]) => (
            <div key={label} className="grid gap-1">
              <dt className="text-sm text-white/70">{label}</dt>
              <dd
                className={cn(
                  "tabular text-3xl leading-none font-extrabold tracking-[-0.02em] font-stretch-condensed",
                  lead ? "text-lime" : "text-white",
                )}
              >
                {value}
              </dd>
              <dd className="text-xs text-white/60">{hint}</dd>
            </div>
          ))}
        </dl>
        <div className="relative mt-6 grid gap-2.5">
          <div
            role="img"
            aria-label={
              openTotal
                ? `Open value by stage: ${stages.map((s) => `${s.name} ${money(sum(open.filter((d) => d.stageId === s.id)), currency)}`).join(", ")}`
                : "No open value yet"
            }
            className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-white/15"
          >
            {stages.map((s, i) => {
              const v = sum(open.filter((d) => d.stageId === s.id));
              return v > 0 ? (
                <span
                  key={s.id}
                  className="bg-lime transition-[flex-grow] duration-500"
                  style={{ flexGrow: v, opacity: shade(i) }}
                />
              ) : null;
            })}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/70">
            {stages.map((s, i) => (
              <li key={s.id} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="size-2 rounded-full bg-lime"
                  style={{ opacity: shade(i) }}
                />
                {s.name}
                <span className="tabular font-semibold text-white">
                  {money(sum(open.filter((d) => d.stageId === s.id)), currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search deals"
            placeholder="Search deals"
            className="h-9 pl-9"
          />
        </label>
        <div
          role="group"
          aria-label="Filter by status"
          className="flex gap-1.5"
        >
          {["all", "open", "won", "lost"].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "h-8 rounded-full px-3 text-sm font-medium capitalize ring-1 ring-foreground/15 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                statusFilter === s
                  ? "bg-forest text-lime ring-forest"
                  : "bg-card text-muted-foreground hover:text-foreground hover:ring-foreground/30",
              )}
            >
              {s}
              <span className="tabular ml-1.5 opacity-70">{counts[s]}</span>
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="View"
          className="ml-auto flex rounded-lg border border-input bg-card p-0.5"
        >
          {(
            [
              ["board", LayoutGrid, "Board view"],
              ["list", List, "List view"],
            ] as const
          ).map(([v, Icon, label]) => (
            <button
              key={v}
              type="button"
              aria-label={label}
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`grid size-8 place-items-center rounded-md transition-colors ${
                view === v
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden />
            </button>
          ))}
        </div>
      </div>

      {view === "list" ? (
        <ul className="overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-foreground/10">
          <li
            aria-hidden
            className="hidden grid-cols-[minmax(0,2fr)_12rem_8rem_5rem_auto] gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-semibold text-muted-foreground md:grid"
          >
            <span>Deal</span>
            <span>Stage</span>
            <span>Value</span>
            <span>Status</span>
            <span className="w-32" />
          </li>
          {visible.map((d) => (
            <li
              key={d.id}
              className="grid items-center gap-2 border-t px-4 py-3 text-sm first:border-t-0 hover:bg-muted/40 md:grid-cols-[minmax(0,2fr)_12rem_8rem_5rem_auto] md:gap-4"
            >
              <span className="truncate font-semibold">{d.title}</span>
              <Picker
                aria-label={`Stage of ${d.title}`}
                value={d.stageId}
                className="h-8"
                onValueChange={(v) =>
                  v !== d.stageId && move.mutate({ id: d.id, stageId: v })
                }
                options={stages.map((s) => ({ value: s.id, label: s.name }))}
              />
              <span className="tabular font-bold">
                {money(d.valueCents, d.currency)}
              </span>
              <span>
                <Badge
                  variant={
                    d.status === "won"
                      ? "ok"
                      : d.status === "lost"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {d.status}
                </Badge>
              </span>
              <span className="flex gap-1 md:w-32 md:justify-end">
                {d.status === "open" ? (
                  <>
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() =>
                        setStatus.mutate({ id: d.id, status: "won" })
                      }
                    >
                      Won
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() =>
                        setStatus.mutate({ id: d.id, status: "lost" })
                      }
                    >
                      Lost
                    </Button>
                  </>
                ) : (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() =>
                      setStatus.mutate({ id: d.id, status: "open" })
                    }
                  >
                    Reopen
                  </Button>
                )}
              </span>
            </li>
          ))}
          {visible.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-muted-foreground">
              No deals match.
            </li>
          )}
        </ul>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
          <div
            className="grid min-w-[56rem] items-start gap-4"
            style={{
              gridTemplateColumns: `repeat(${stages.length}, minmax(15rem, 1fr))`,
            }}
          >
            {stages.map((stage, i) => {
              const here = visible.filter((d) => d.stageId === stage.id);
              const isOver = over === stage.id;
              return (
                <section
                  key={stage.id}
                  aria-label={stage.name}
                  onDragOver={(e) => {
                    if (!dragging) return;
                    e.preventDefault();
                    setOver(stage.id);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node))
                      setOver(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const d = items.find((x) => x.id === dragging);
                    if (d && d.stageId !== stage.id)
                      move.mutate({ id: d.id, stageId: stage.id });
                    setDragging(null);
                    setOver(null);
                  }}
                  className={`grid content-start gap-3 rounded-xl p-3 transition-colors ${
                    isOver
                      ? "bg-signal/10 ring-2 ring-signal/40"
                      : "bg-foreground/5 ring-1 ring-transparent"
                  }`}
                >
                  <div className="grid gap-2 px-1">
                    <span
                      aria-hidden
                      className="h-1 rounded-full bg-signal"
                      style={{ opacity: shade(i) }}
                    />
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-extrabold tracking-[-0.01em] font-stretch-condensed">
                        {stage.name}
                      </h2>
                      <Badge variant="secondary" className="rounded-full">
                        {here.length}
                      </Badge>
                      <span className="tabular ml-auto text-xs font-semibold text-muted-foreground">
                        {money(sum(here), currency)}
                      </span>
                    </div>
                  </div>
                  <div
                    className="grid min-h-16 content-start gap-2"
                    data-testid={`stage-${stage.name}`}
                  >
                    {here.map((d) => (
                      <article
                        key={d.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", d.id);
                          setDragging(d.id);
                        }}
                        onDragEnd={() => {
                          setDragging(null);
                          setOver(null);
                        }}
                        className={cn(
                          "group grid cursor-grab gap-2.5 rounded-lg bg-card p-3 text-sm shadow-xs ring-1 ring-foreground/10 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:ring-foreground/25 active:cursor-grabbing",
                          // Won and lost read from a tint and the badge below, not from an edge stripe.
                          d.status === "won" && "bg-ok/5 ring-ok/30",
                          d.status === "lost" && "opacity-70",
                          dragging === d.id && "scale-[0.98] opacity-50",
                        )}
                      >
                        <div className="flex items-start gap-1.5">
                          <GripVertical
                            className="mt-0.5 size-4 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground"
                            aria-hidden
                          />
                          <span className="font-semibold">{d.title}</span>
                        </div>
                        <div className="flex items-center justify-between pl-5.5">
                          <span className="tabular text-lg leading-none font-extrabold tracking-[-0.02em] font-stretch-condensed">
                            {money(d.valueCents, d.currency)}
                          </span>
                          {d.status !== "open" && (
                            <Badge
                              variant={
                                d.status === "won" ? "ok" : "destructive"
                              }
                            >
                              {d.status}
                            </Badge>
                          )}
                        </div>
                        {/* Where a mouse can hover, the controls wait until you point at the card; touch and keyboard always see them. */}
                        <div className="flex flex-wrap items-center gap-1 border-t pt-2 pl-4 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Move ${d.title} back`}
                            disabled={i === 0}
                            onClick={() =>
                              move.mutate({
                                id: d.id,
                                stageId: stages[i - 1]!.id,
                              })
                            }
                          >
                            <ChevronLeft />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Move ${d.title} forward`}
                            disabled={i === stages.length - 1}
                            onClick={() =>
                              move.mutate({
                                id: d.id,
                                stageId: stages[i + 1]!.id,
                              })
                            }
                          >
                            <ChevronRight />
                          </Button>
                          {d.status === "open" ? (
                            <span className="ml-auto flex gap-1">
                              <Button
                                size="xs"
                                variant="secondary"
                                onClick={() =>
                                  setStatus.mutate({ id: d.id, status: "won" })
                                }
                              >
                                Won
                              </Button>
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() =>
                                  setStatus.mutate({ id: d.id, status: "lost" })
                                }
                              >
                                Lost
                              </Button>
                            </span>
                          ) : (
                            <Button
                              size="xs"
                              variant="ghost"
                              className="ml-auto"
                              onClick={() =>
                                setStatus.mutate({ id: d.id, status: "open" })
                              }
                            >
                              Reopen
                            </Button>
                          )}
                        </div>
                      </article>
                    ))}
                    {here.length === 0 && (
                      <p className="rounded-lg border border-dashed border-foreground/20 px-3 py-5 text-center text-xs text-muted-foreground">
                        Drop a deal here
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
