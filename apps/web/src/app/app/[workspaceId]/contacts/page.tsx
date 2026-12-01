"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Download,
  Search,
  Tag as TagIcon,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { Avatar, PageHeader, Skeleton } from "@/components/app-ui";
import { useConfirm, usePrompt } from "@/components/dialogs";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Picker } from "@/components/ui/picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, type Contact, type Page, type Tag } from "@/lib/api";

const added = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const secondary = buttonVariants({ variant: "outline" });

// "3 days ago" reads faster than a date in a list; the exact date stays in the tooltip.
const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days < 1) return "Today";
  if (days < 30) return `${days}d ago`;
  return added(iso);
};

// Few tags read best as chips you can see at once; many tags fall back to a menu.
const CHIP_LIMIT = 6;

export default function ContactsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const qc = useQueryClient();
  const router = useRouter();
  const params = useSearchParams();
  const confirm = useConfirm();
  const prompt = usePrompt();
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  // `?new=1` (from Quick add and the dashboard) opens the form straight away.
  const adding = params.get("new") === "1";
  const setAdding = (open: boolean) =>
    router.replace(`/app/${workspaceId}/contacts${open ? "?new=1" : ""}`);

  const tags = useQuery({
    queryKey: [workspaceId, "tags"],
    queryFn: () => api<Tag[]>(`${base}/tags`),
  });
  const contacts = useInfiniteQuery({
    queryKey: [workspaceId, "contacts", q, tag],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      api<Page<Contact>>(
        `${base}/contacts?limit=25${q ? `&q=${encodeURIComponent(q)}` : ""}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}${pageParam ? `&cursor=${pageParam}` : ""}`,
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const create = useMutation({
    mutationFn: (body: { email: string; name?: string; tags?: string[] }) =>
      api(`${base}/contacts`, { body }),
    onSuccess: () => {
      toast.success("Contact created");
      setAdding(false);
      void qc.invalidateQueries({ queryKey: [workspaceId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function importCsv(file: File) {
    try {
      const r = await api<{
        created: number;
        updated: number;
        errors: unknown[];
      }>(`${base}/contacts/import`, { raw: await file.text() });
      toast.success(
        `Imported: ${r.created} new, ${r.updated} updated, ${r.errors.length} errors`,
      );
      void qc.invalidateQueries({ queryKey: [workspaceId] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const rows = contacts.data?.pages.flatMap((p) => p.items) ?? [];
  const selected = rows.filter((c) => picked.has(c.id));
  const allPicked = rows.length > 0 && selected.length === rows.length;
  const toggle = (id: string) =>
    setPicked((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // Bulk actions are one request per contact: fine for a page of 25, and keeps the API small.
  async function bulk(work: (c: Contact) => Promise<unknown>, done: string) {
    const results = await Promise.allSettled(selected.map(work));
    const failed = results.filter((r) => r.status === "rejected").length;
    if (failed)
      toast.error(`${failed} of ${results.length} could not be changed`);
    else toast.success(done);
    setPicked(new Set());
    void qc.invalidateQueries({ queryKey: [workspaceId] });
  }
  const bulkTag = async () => {
    const name = await prompt({
      title: `Add a tag to ${selected.length} contact${selected.length === 1 ? "" : "s"}`,
      label: "Tag",
      placeholder: "e.g. customer",
      confirmLabel: "Add tag",
    });
    if (!name) return;
    await bulk(
      (c) =>
        api(`${base}/contacts/${c.id}/tags`, {
          method: "PUT",
          body: {
            tags: [...new Set([...c.tags.map((t) => t.name), name])],
          },
        }),
      `Tagged ${selected.length} with ${name}`,
    );
  };
  const bulkDelete = async () => {
    const ok = await confirm({
      title: `Delete ${selected.length} contact${selected.length === 1 ? "" : "s"}?`,
      description:
        "Their notes, tasks and history are removed too. This cannot be undone.",
      confirmLabel: "Delete contacts",
      destructive: true,
    });
    if (ok)
      await bulk(
        (c) => api(`${base}/contacts/${c.id}`, { method: "DELETE" }),
        `Deleted ${selected.length}`,
      );
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Contacts"
        description={
          <>
            Everyone you can reach from this workspace
            {rows.length > 0 && (
              <>
                {" "}
                ·{" "}
                <span className="tabular font-semibold text-foreground">
                  {rows.length}
                  {contacts.hasNextPage ? "+" : ""}
                </span>{" "}
                {q ? "found" : "listed"}
              </>
            )}
            .
          </>
        }
        actions={
          <>
            <label
              className={`${secondary} cursor-pointer gap-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-signal`}
            >
              <Upload aria-hidden />
              Import CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                aria-label="Import CSV"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importCsv(f);
                  e.target.value = "";
                }}
              />
            </label>
            <a
              href={`${base}/contacts/export`}
              className={`${secondary} gap-2`}
            >
              <Download aria-hidden />
              Export CSV
            </a>
            <Button variant="signal" onClick={() => setAdding(true)}>
              <UserPlus aria-hidden />
              Add contact
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            aria-label="Search contacts"
            placeholder="Search by email or name"
            className="h-10 pl-9"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        {(tags.data?.length ?? 0) > CHIP_LIMIT && (
          <Picker
            aria-label="Filter by tag"
            className="h-10 w-44"
            value={tag || "all"}
            onValueChange={(v) => setTag(v === "all" ? "" : v)}
            options={[
              { value: "all", label: "All tags" },
              ...tags.data!.map((t) => ({ value: t.name, label: t.name })),
            ]}
          />
        )}
        {(tags.data?.length ?? 0) > 0 && tags.data!.length <= CHIP_LIMIT && (
          <div
            role="group"
            aria-label="Filter by tag"
            className="flex flex-wrap gap-1.5"
          >
            {[{ id: "all", name: "" }, ...tags.data!].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tag === t.name}
                onClick={() => setTag(t.name)}
                className={cn(
                  "h-8 rounded-full px-3 text-sm font-medium ring-1 ring-foreground/15 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                  tag === t.name
                    ? "bg-forest text-lime ring-forest"
                    : "bg-card text-muted-foreground hover:text-foreground hover:ring-foreground/30",
                )}
              >
                {t.name || "All"}
              </button>
            ))}
          </div>
        )}
      </div>

      {contacts.isLoading ? (
        <div className="grid gap-2" aria-busy>
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Users}
          className="max-w-xl rounded-xl"
          title={q ? `Nothing matches “${q}”.` : "No contacts yet."}
          actions={
            !q && (
              <>
                <Button variant="signal" onClick={() => setAdding(true)}>
                  Add your first contact
                </Button>
                <Link href={`/app/${workspaceId}/forms`} className={secondary}>
                  Create a form
                </Link>
              </>
            )
          }
        >
          {q
            ? "Check the spelling, or search by part of an email address."
            : "Add people one by one, import a CSV (GoHighLevel exports work too), or let a form on your website collect them."}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 pl-5">
                  <input
                    type="checkbox"
                    aria-label="Select all contacts"
                    checked={allPicked}
                    onChange={() =>
                      setPicked(
                        allPicked ? new Set() : new Set(rows.map((c) => c.id)),
                      )
                    }
                    className="size-4 cursor-pointer rounded accent-[var(--signal)]"
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Source</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="hidden pr-5 text-right sm:table-cell">
                  Added
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <TableRow
                  key={c.id}
                  data-state={picked.has(c.id) ? "selected" : undefined}
                  className="group/row relative hover:bg-accent/60 data-[state=selected]:bg-accent [&:hover>td:first-child]:shadow-[inset_2px_0_0_var(--signal)] data-[state=selected]:[&>td:first-child]:shadow-[inset_2px_0_0_var(--signal)]"
                >
                  <TableCell className="relative z-10 w-10 py-3 pl-5">
                    <input
                      type="checkbox"
                      aria-label={`Select ${c.name || c.email}`}
                      checked={picked.has(c.id)}
                      onChange={() => toggle(c.id)}
                      className="size-4 cursor-pointer rounded accent-[var(--signal)]"
                    />
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} email={c.email} />
                      <span className="grid min-w-0">
                        {c.name && (
                          <span className="truncate font-semibold">
                            {c.name}
                          </span>
                        )}
                        {/* The email is the link (its name is the address); the pseudo-element stretches it over the whole row. */}
                        <Link
                          href={`/app/${workspaceId}/contacts/${c.id}`}
                          className={`truncate decoration-signal underline-offset-4 outline-none group-hover/row:underline after:absolute after:inset-0 focus-visible:underline ${
                            c.name ? "text-muted-foreground" : "font-semibold"
                          }`}
                        >
                          {c.email}
                        </Link>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="rounded-sm bg-foreground/6 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                      {c.source}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex flex-wrap gap-1">
                      {c.tags.map((t) => (
                        <Badge
                          key={t.id}
                          variant="secondary"
                          className="rounded-full px-2"
                        >
                          {t.name}
                        </Badge>
                      ))}
                    </span>
                  </TableCell>
                  <TableCell
                    title={added(c.createdAt)}
                    className="tabular hidden pr-5 text-right text-muted-foreground sm:table-cell"
                  >
                    {ago(c.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {contacts.hasNextPage && (
        <Button
          variant="outline"
          className="justify-self-center"
          onClick={() => contacts.fetchNextPage()}
          disabled={contacts.isFetchingNextPage}
        >
          {contacts.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      )}

      {selected.length > 0 && (
        <div
          role="toolbar"
          aria-label="Bulk actions"
          className="sticky bottom-4 z-20 flex flex-wrap items-center gap-2 justify-self-center rounded-full bg-forest py-2 pr-2 pl-5 text-sm text-white shadow-lg ring-1 ring-white/10"
        >
          <span className="tabular mr-2 font-semibold text-lime">
            {selected.length} selected
          </span>
          <Button size="sm" variant="secondary" onClick={bulkTag}>
            <TagIcon aria-hidden />
            Add tag
          </Button>
          <Button size="sm" variant="secondary" onClick={bulkDelete}>
            <Trash2 aria-hidden />
            Delete
          </Button>
          <button
            type="button"
            onClick={() => setPicked(new Set())}
            className="rounded-full px-3 py-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            Clear
          </button>
        </div>
      )}

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">New contact</DialogTitle>
            <DialogDescription>
              Only an email address is required. You can fill in the rest later.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const tags = String(f.get("tags") ?? "")
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);
              create.mutate({
                email: String(f.get("email")),
                name: String(f.get("name") ?? "") || undefined,
                tags,
              });
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="c-email">Email</Label>
              <Input
                id="c-email"
                name="email"
                type="email"
                required
                autoFocus
                placeholder="ada@example.com"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="c-name">Name</Label>
              <Input id="c-name" name="name" placeholder="Ada Lovelace" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="c-tags">Tags (comma separated)</Label>
              <Input id="c-tags" name="tags" placeholder="lead, conference" />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAdding(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="signal"
                disabled={create.isPending}
              >
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
