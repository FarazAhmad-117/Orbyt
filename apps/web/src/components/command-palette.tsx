"use client";

import { useQuery } from "@tanstack/react-query";
import { CornerDownLeft, Search, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/app-ui";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { api, type Contact, type Page } from "@/lib/api";

export interface PaletteItem {
  id: string;
  label: string;
  hint?: string;
  icon?: LucideIcon;
  href: string;
}

/**
 * Jump anywhere: pages, quick actions and contacts, from the keyboard (Ctrl or Cmd + K) or the search
 * box in the top bar. The list is filtered as you type and the best match is always the selected row.
 */
export function CommandPalette({
  open,
  onOpenChange,
  workspaceId,
  items,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  items: PaletteItem[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const term = q.trim().toLowerCase();
  const people = useQuery({
    queryKey: [workspaceId, "palette", term],
    queryFn: () =>
      api<Page<Contact>>(
        `/api/w/${workspaceId}/contacts?limit=5&q=${encodeURIComponent(term)}`,
      ),
    enabled: open && term.length >= 2,
    staleTime: 10_000,
  });

  const rows = useMemo<PaletteItem[]>(() => {
    const pages = items.filter(
      (i) =>
        !term ||
        i.label.toLowerCase().includes(term) ||
        i.hint?.toLowerCase().includes(term),
    );
    const contacts = (people.data?.items ?? []).map((c) => ({
      id: `c-${c.id}`,
      label: c.name || c.email,
      hint: c.name ? c.email : "Contact",
      href: `/app/${workspaceId}/contacts/${c.id}`,
    }));
    return [...pages, ...contacts];
  }, [items, term, people.data, workspaceId]);

  const go = (i: PaletteItem | undefined) => {
    if (!i) return;
    onOpenChange(false);
    router.push(i.href);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setQ("");
          setCursor(0);
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-[18%] gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search and jump</DialogTitle>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls="palette-list"
            aria-label="Search pages, actions and contacts"
            placeholder="Search pages, actions and contacts…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, rows.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(rows[cursor]);
              }
            }}
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded-md border px-1.5 py-0.5 text-[0.7rem] text-muted-foreground">
            Esc
          </kbd>
        </div>
        <ul
          id="palette-list"
          role="listbox"
          className="max-h-80 overflow-y-auto p-2"
        >
          {rows.map((r, i) => (
            <li key={r.id} role="option" aria-selected={i === cursor}>
              <button
                type="button"
                onMouseMove={() => setCursor(i)}
                onClick={() => go(r)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  i === cursor ? "bg-muted" : ""
                }`}
              >
                {r.icon ? (
                  <r.icon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                ) : (
                  <Avatar name={r.label} className="size-6 text-[0.6rem]" />
                )}
                <span className="truncate font-medium">{r.label}</span>
                {r.hint && (
                  <span className="truncate text-muted-foreground">
                    {r.hint}
                  </span>
                )}
                {i === cursor && (
                  <CornerDownLeft
                    className="ml-auto size-3.5 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                )}
              </button>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">
              Nothing matches “{q}”. Try a page name or part of a contact’s
              email.
            </li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
