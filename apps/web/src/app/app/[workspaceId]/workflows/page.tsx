"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarClock,
  Webhook,
  Workflow as WorkflowIcon,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app-ui";
import { Badge } from "@/components/ui/badge";
import { useConfirm } from "@/components/dialogs";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Picker } from "@/components/ui/picker";
import { api } from "@/lib/api";
import {
  EVENTS,
  TRIGGER_LABELS,
  type TriggerType,
  type Workflow,
} from "@/lib/workflow";

const TRIGGER_ICON = {
  event: Zap,
  schedule: CalendarClock,
  webhook: Webhook,
  manual: WorkflowIcon,
} as const;

export default function WorkflowsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const router = useRouter();
  const qc = useQueryClient();
  const confirm = useConfirm();
  const [creating, setCreating] = useState(false);
  const [triggerType, setTriggerType] = useState<TriggerType>("event");

  const list = useQuery({
    queryKey: [workspaceId, "workflows"],
    queryFn: () => api<Workflow[]>(`${base}/workflows`),
  });
  const create = useMutation({
    mutationFn: (body: object) => api<Workflow>(`${base}/workflows`, { body }),
    onSuccess: (wf) => router.push(`/app/${workspaceId}/workflows/${wf.id}`),
    onError: (e: Error) => toast.error(e.message),
  });
  const templates = useQuery({
    queryKey: [workspaceId, "workflow-templates"],
    queryFn: () =>
      api<{ key: string; name: string; description: string }[]>(
        `${base}/workflow-templates`,
      ),
  });
  const fromTemplate = useMutation({
    mutationFn: (key: string) =>
      api<Workflow>(`${base}/workflow-templates/${key}/use`, { body: {} }),
    onSuccess: (wf) => router.push(`/app/${workspaceId}/workflows/${wf.id}`),
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) =>
      api(`${base}/workflows/${id}`, { method: "DELETE" }),
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: [workspaceId, "workflows"] }),
  });

  return (
    <div className="page-cols grid gap-6">
      <PageHeader
        title="Workflows"
        description="Set a trigger, add steps, and let Orbyt do the follow-up for you."
        actions={
          <Button
            variant={creating ? "outline" : "signal"}
            onClick={() => setCreating((v) => !v)}
          >
            {creating ? "Cancel" : "New workflow"}
          </Button>
        }
      />

      {creating && (
        <Card>
          <CardHeader>
            <CardTitle>New workflow</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                create.mutate({
                  name: String(f.get("name")),
                  triggerType,
                  ...(triggerType === "event"
                    ? { triggerEvent: String(f.get("event")) }
                    : {}),
                  ...(triggerType === "schedule"
                    ? { scheduleMinutes: Number(f.get("minutes")) }
                    : {}),
                  graph: {
                    nodes: [{ id: "trigger", type: "trigger", config: {} }],
                    edges: [],
                  },
                });
              }}
            >
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="wf-name">Name</Label>
                <Input id="wf-name" name="name" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wf-trigger">Starts</Label>
                <Picker
                  id="wf-trigger"
                  value={triggerType}
                  onValueChange={(v) => setTriggerType(v as TriggerType)}
                  options={Object.entries(TRIGGER_LABELS).map(
                    ([value, label]) => ({ value, label }),
                  )}
                />
              </div>
              {triggerType === "schedule" && (
                <div className="grid gap-2">
                  <Label htmlFor="wf-minutes">Every (minutes, 5 or more)</Label>
                  <Input
                    id="wf-minutes"
                    name="minutes"
                    type="number"
                    min={5}
                    defaultValue={60}
                    required
                  />
                </div>
              )}
              {triggerType === "event" && (
                <div className="grid gap-2">
                  <Label htmlFor="wf-event">Event</Label>
                  <Picker
                    id="wf-event"
                    name="event"
                    defaultValue={EVENTS[0]}
                    options={EVENTS.map((ev) => ({ value: ev, label: ev }))}
                  />
                </div>
              )}
              <Button
                type="submit"
                className="justify-self-start"
                disabled={create.isPending}
              >
                Create and open editor
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {creating && (
        <Card>
          <CardHeader>
            <CardTitle>Or start from a template</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {templates.data?.map((t) => (
              <div
                key={t.key}
                className="grid content-start gap-2 rounded-lg bg-muted/50 p-4 text-sm ring-1 ring-foreground/10"
              >
                <span className="text-base font-bold">{t.name}</span>
                <span className="text-muted-foreground">{t.description}</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="justify-self-start"
                  disabled={fromTemplate.isPending}
                  onClick={() => fromTemplate.mutate(t.key)}
                >
                  Use this template
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3">
        {list.data?.length === 0 && (
          <EmptyState
            icon={WorkflowIcon}
            title="No workflows yet."
            actions={
              <Button variant="signal" onClick={() => setCreating(true)}>
                Create your first workflow
              </Button>
            }
          >
            Automations that run on an event, a webhook or a schedule. Start
            from a template or build one on the canvas.
          </EmptyState>
        )}
        {list.data?.map((w) => (
          <Card key={w.id}>
            <CardContent className="flex flex-wrap items-center gap-3 text-sm">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-signal/12 text-signal"
              >
                {(() => {
                  const Icon = TRIGGER_ICON[w.triggerType] ?? WorkflowIcon;
                  return <Icon className="size-5" />;
                })()}
              </span>
              <div className="mr-auto grid min-w-0">
                <Link
                  href={`/app/${workspaceId}/workflows/${w.id}`}
                  className="truncate text-base font-bold decoration-signal underline-offset-4 hover:underline"
                >
                  {w.name}
                </Link>
                <span className="truncate font-mono text-xs text-muted-foreground">
                  {w.triggerType === "event"
                    ? w.triggerEvent
                    : w.triggerType === "schedule"
                      ? `every ${w.scheduleMinutes} min`
                      : w.triggerType}
                </span>
              </div>
              <span className="tabular text-muted-foreground">
                {w.graph.nodes.length - 1} step(s)
              </span>
              <Badge variant={w.status === "active" ? "ok" : "secondary"}>
                {w.status}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const ok = await confirm({
                    title: `Delete "${w.name}"?`,
                    description:
                      "The workflow and its run history are removed. This cannot be undone.",
                    confirmLabel: "Delete workflow",
                    destructive: true,
                  });
                  if (ok) remove.mutate(w.id);
                }}
              >
                Delete
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
