"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  GripVertical,
  Plus,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Skeleton, StatCard } from "@/components/app-ui";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, money, type Deal, type Page, type Pipeline } from "@/lib/api";

export default function DealsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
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
  const currency = items[0]?.currency ?? "USD";

  return (
    <div className="mx-auto grid max-w-[96rem] gap-6">
      <PageHeader
        title="Deals"
        description={`${pipeline.name} pipeline · drag a card to another stage, or use the arrows.`}
        actions={
          <>
            {pipelines.data!.length > 1 && (
              <select
                aria-label="Pipeline"
                className="h-9 rounded-lg border border-input bg-card px-3 text-sm font-medium"
                value={pipeline.id}
                onChange={(e) => setSelected(e.target.value)}
              >
                {pipelines.data!.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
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

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Open value"
          icon={CircleDollarSign}
          value={money(sum(open), currency)}
          hint={`${open.length} in progress`}
        />
        <StatCard
          label="Won"
          icon={Trophy}
          tone="ok"
          value={money(sum(won), currency)}
          hint={`${won.length} closed`}
        />
        <StatCard
          label="Average size"
          icon={TrendingUp}
          tone="warn"
          value={money(
            items.length ? Math.round(sum(items) / items.length) : 0,
            currency,
          )}
          hint="across every deal"
        />
      </div>

      <div className="-mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        <div
          className="grid min-w-[56rem] items-start gap-4"
          style={{
            gridTemplateColumns: `repeat(${stages.length}, minmax(15rem, 1fr))`,
          }}
        >
          {stages.map((stage, i) => {
            const here = items.filter((d) => d.stageId === stage.id);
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
                <div className="flex items-center gap-2 px-1">
                  <h2 className="text-sm font-bold">{stage.name}</h2>
                  <Badge variant="secondary">{here.length}</Badge>
                  <span className="tabular ml-auto text-xs font-semibold text-muted-foreground">
                    {money(sum(here), currency)}
                  </span>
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
                      className={`group grid cursor-grab gap-2 rounded-lg bg-card p-3 text-sm shadow-xs ring-1 ring-foreground/10 transition-all duration-150 hover:shadow-md hover:ring-foreground/25 active:cursor-grabbing ${
                        dragging === d.id ? "scale-[0.98] opacity-50" : ""
                      }`}
                    >
                      <div className="flex items-start gap-1.5">
                        <GripVertical
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-muted-foreground"
                          aria-hidden
                        />
                        <span className="font-semibold">{d.title}</span>
                      </div>
                      <div className="flex items-center justify-between pl-5.5">
                        <span className="tabular font-bold">
                          {money(d.valueCents, d.currency)}
                        </span>
                        {d.status !== "open" && (
                          <Badge
                            variant={d.status === "won" ? "ok" : "destructive"}
                          >
                            {d.status}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1 pl-4">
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
    </div>
  );
}
