"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Building2,
  CircleDollarSign,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, PageHeader, Skeleton, StatCard } from "@/components/app-ui";
import { useConfirm, usePrompt } from "@/components/dialogs";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Picker } from "@/components/ui/picker";
import { api, type Org, type SubAccount } from "@/lib/api";

const money = (cents: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
const since = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A–Z" },
  { value: "contacts", label: "Most contacts" },
];
const sorters: Record<string, (a: SubAccount, b: SubAccount) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  name: (a, b) => a.name.localeCompare(b.name),
  contacts: (a, b) => b.contacts - a.contacts,
};

export default function SubAccountsPage() {
  const qc = useQueryClient();
  const confirm = useConfirm();
  const prompt = usePrompt();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const orgs = useQuery({
    queryKey: ["orgs"],
    queryFn: () => api<Org[]>("/api/orgs"),
  });
  // Owners and admins run the agency; a plain member has no agency view.
  const org = orgs.data?.find((o) => o.role !== "member");
  const subs = useQuery({
    queryKey: ["agency", org?.id],
    queryFn: () => api<SubAccount[]>(`/api/orgs/${org!.id}/workspaces`),
    enabled: !!org,
  });

  const refresh = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["agency"] }),
      qc.invalidateQueries({ queryKey: ["workspaces"] }),
    ]);
  const fail = (e: Error) => toast.error(e.message);
  const create = useMutation({
    mutationFn: (name: string) =>
      api(`/api/orgs/${org!.id}/workspaces`, { body: { name } }),
    onSuccess: (_, name) => {
      toast.success(`Created ${name}`);
      void refresh();
    },
    onError: fail,
  });
  const rename = useMutation({
    mutationFn: (v: { id: string; name: string }) =>
      api(`/api/orgs/${org!.id}/workspaces/${v.id}`, {
        method: "PATCH",
        body: { name: v.name },
      }),
    onSuccess: () => void refresh(),
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: (id: string) =>
      api(`/api/orgs/${org!.id}/workspaces/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Sub-account deleted");
      void refresh();
    },
    onError: fail,
  });

  const askCreate = async () => {
    const name = await prompt({
      title: "Create sub-account",
      description:
        "A separate space for one client or brand, with its own contacts, deals, mailboxes and settings.",
      label: "Sub-account name",
      placeholder: "e.g. Acme Plumbing",
      confirmLabel: "Create sub-account",
    });
    if (name) create.mutate(name);
  };
  const askRename = async (s: SubAccount) => {
    const name = await prompt({
      title: "Rename sub-account",
      label: "Sub-account name",
      defaultValue: s.name,
      confirmLabel: "Save",
    });
    if (name && name !== s.name) rename.mutate({ id: s.id, name });
  };
  const askDelete = async (s: SubAccount) => {
    const ok = await confirm({
      title: `Delete ${s.name}?`,
      description: `Its ${s.contacts} contact(s), ${s.openDeals} open deal(s), mailboxes, workflows and everything else are removed for good. This cannot be undone.`,
      confirmLabel: "Delete sub-account",
      destructive: true,
    });
    if (ok) remove.mutate(s.id);
  };

  const all = subs.data ?? [];
  const shown = all
    .filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort(sorters[sort]);
  const totals = {
    contacts: all.reduce((n, s) => n + s.contacts, 0),
    value: all.reduce((n, s) => n + s.openValueCents, 0),
    seats: all.reduce((n, s) => n + s.members, 0),
  };

  const rowMenu = (s: SubAccount) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${s.name}`}
          />
        }
      >
        <MoreHorizontal aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem render={<Link href={`/app/${s.id}`} />}>
          <ArrowUpRight aria-hidden />
          Open
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => askRename(s)}>
          <Pencil aria-hidden />
          Rename
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => askDelete(s)}>
          <Trash2 aria-hidden />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (orgs.data && !org)
    return (
      <EmptyState
        title="Agency view is for owners and admins."
        actions={
          <Button render={<Link href="/app" />} variant="signal">
            Go to your account
          </Button>
        }
      >
        Ask the agency owner to make you an admin if you need to manage
        sub-accounts.
      </EmptyState>
    );

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Sub-accounts"
        description={
          org
            ? `${org.name} · one space per client or brand, each with its own contacts, deals and settings.`
            : undefined
        }
        actions={
          <Button
            variant="signal"
            className="gap-1.5"
            onClick={askCreate}
            disabled={!org || create.isPending}
          >
            <Plus aria-hidden />
            Create sub-account
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Sub-accounts"
          value={subs.data ? all.length : "–"}
          icon={Building2}
        />
        <StatCard
          label="Contacts"
          value={subs.data ? totals.contacts.toLocaleString() : "–"}
          hint="across all sub-accounts"
          icon={Users}
          tone="signal"
        />
        <StatCard
          label="Open pipeline"
          value={subs.data ? money(totals.value) : "–"}
          icon={CircleDollarSign}
          tone="ok"
        />
        <StatCard
          label="Team seats"
          value={subs.data ? totals.seats : "–"}
          hint="people with direct access"
          icon={UserCheck}
          tone="warn"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search sub-accounts"
            placeholder="Search sub-accounts"
            className="h-9 pl-9"
          />
        </label>
        <Picker
          aria-label="Sort sub-accounts"
          value={sort}
          onValueChange={setSort}
          options={SORTS}
          className="w-44"
        />
        <div
          role="group"
          aria-label="View"
          className="ml-auto flex rounded-lg border border-input bg-card p-0.5"
        >
          {(
            [
              ["grid", LayoutGrid, "Grid view"],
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

      {subs.isLoading || orgs.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          title={q ? "No sub-account matches that." : "No sub-accounts yet."}
          actions={
            !q && (
              <Button variant="signal" onClick={askCreate}>
                Create sub-account
              </Button>
            )
          }
        >
          {q
            ? "Try a different name."
            : "Create one for each client or brand you work with."}
        </EmptyState>
      ) : view === "grid" ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((s) => (
            <li
              key={s.id}
              className="group/card relative grid gap-4 rounded-xl bg-card p-5 shadow-xs ring-1 ring-foreground/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-foreground/20"
            >
              <div className="flex items-start gap-3">
                <Avatar name={s.name} className="size-11 rounded-lg text-sm" />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <h2 className="truncate text-lg leading-tight font-extrabold tracking-[-0.01em] font-stretch-condensed">
                    {s.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Created {since(s.createdAt)}
                  </p>
                </div>
                {rowMenu(s)}
              </div>
              <dl className="grid grid-cols-3 gap-2 text-sm">
                {[
                  ["Contacts", s.contacts.toLocaleString()],
                  ["Open deals", s.openDeals.toLocaleString()],
                  ["Pipeline", money(s.openValueCents)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-muted/60 px-3 py-2">
                    <dt className="text-[0.7rem] text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="tabular truncate font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  {s.members} {s.members === 1 ? "person" : "people"}
                </span>
                <Button
                  render={<Link href={`/app/${s.id}`} />}
                  variant="outline"
                  size="sm"
                  className="ml-auto gap-1"
                >
                  Open
                  <ArrowUpRight aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-foreground/10">
          <li
            aria-hidden
            className="hidden grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-semibold text-muted-foreground md:grid"
          >
            <span>Name</span>
            <span>Contacts</span>
            <span>Open deals</span>
            <span>Pipeline</span>
            <span>Created</span>
            <span className="w-24" />
          </li>
          {shown.map((s) => (
            <li
              key={s.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t px-4 py-3 text-sm first:border-t-0 hover:bg-muted/40 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <Avatar name={s.name} className="size-8 rounded-lg text-xs" />
                <span className="truncate font-semibold">{s.name}</span>
              </span>
              <span className="tabular hidden md:block">
                {s.contacts.toLocaleString()}
              </span>
              <span className="tabular hidden md:block">{s.openDeals}</span>
              <span className="tabular hidden md:block">
                {money(s.openValueCents)}
              </span>
              <span className="hidden text-muted-foreground md:block">
                {since(s.createdAt)}
              </span>
              <span className="flex items-center justify-end gap-1">
                <Button
                  render={<Link href={`/app/${s.id}`} />}
                  variant="outline"
                  size="sm"
                >
                  Open
                </Button>
                {rowMenu(s)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
