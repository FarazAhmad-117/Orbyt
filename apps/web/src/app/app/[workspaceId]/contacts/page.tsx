"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Download, Search, Upload, UserPlus } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, PageHeader, Skeleton } from "@/components/app-ui";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, type Contact, type Page } from "@/lib/api";

const added = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const secondary = buttonVariants({ variant: "outline" });

export default function ContactsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const base = `/api/w/${workspaceId}`;
  const qc = useQueryClient();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  // `?new=1` (from Quick add and the dashboard) opens the form straight away.
  const adding = params.get("new") === "1";
  const setAdding = (open: boolean) =>
    router.replace(`/app/${workspaceId}/contacts${open ? "?new=1" : ""}`);

  const contacts = useInfiniteQuery({
    queryKey: [workspaceId, "contacts", q],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      api<Page<Contact>>(
        `${base}/contacts?limit=25${q ? `&q=${encodeURIComponent(q)}` : ""}${pageParam ? `&cursor=${pageParam}` : ""}`,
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

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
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

      <div className="relative max-w-md">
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

      {contacts.isLoading ? (
        <div className="grid gap-2" aria-busy>
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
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
                <TableHead className="pl-5">Name</TableHead>
                <TableHead className="hidden md:table-cell">Source</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="hidden pr-5 text-right sm:table-cell">
                  Added
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <TableRow key={c.id} className="group/row relative">
                  <TableCell className="py-3 pl-5">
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
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {c.source}
                  </TableCell>
                  <TableCell>
                    <span className="flex flex-wrap gap-1">
                      {c.tags.map((t) => (
                        <Badge key={t.id} variant="secondary">
                          {t.name}
                        </Badge>
                      ))}
                    </span>
                  </TableCell>
                  <TableCell className="tabular hidden pr-5 text-right text-muted-foreground sm:table-cell">
                    {added(c.createdAt)}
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
