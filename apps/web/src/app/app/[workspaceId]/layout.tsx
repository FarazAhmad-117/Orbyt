"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  Building2,
  Check,
  ChevronsUpDown,
  CircleDollarSign,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Send,
  Settings,
  UserPlus,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar, Skeleton, ThemeSwitch } from "@/components/app-ui";
import { Wordmark } from "@/components/brand";
import { CommandPalette, type PaletteItem } from "@/components/command-palette";
import { usePrompt } from "@/components/dialogs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  api,
  authClient,
  type Conversation,
  type Org,
  type Page,
  type Workspace,
} from "@/lib/api";

// Grouped by what you are doing: working with customers, reaching them, and letting the system run.
const NAV: { group: string; items: [string, string, LucideIcon][] }[] = [
  {
    group: "Customers",
    items: [
      ["contacts", "Contacts", Users],
      ["deals", "Deals", CircleDollarSign],
      ["tasks", "Tasks", ListChecks],
    ],
  },
  {
    group: "Outreach",
    items: [
      ["inbox", "Inbox", Inbox],
      ["sequences", "Sequences", Send],
      ["mailboxes", "Mailboxes", Mail],
      ["forms", "Forms", ClipboardList],
    ],
  },
  {
    group: "Automation",
    items: [
      ["workflows", "Workflows", Workflow],
      ["knowledge", "Knowledge", BookOpen],
    ],
  },
];

const QUICK_ADD: [label: string, slug: string, Icon: LucideIcon][] = [
  ["Contact", "contacts", UserPlus],
  ["Deal", "deals", CircleDollarSign],
  ["Task", "tasks", ListChecks],
  ["Workflow", "workflows", Workflow],
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const session = authClient.useSession();
  const qc = useQueryClient();
  const prompt = usePrompt();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const workspaces = useQuery({
    queryKey: ["workspaces"],
    queryFn: () => api<Workspace[]>("/api/me/workspaces"),
    enabled: !!session.data,
  });

  // Which agencies the person runs: owners and admins get the agency view and can add sub-accounts.
  const orgs = useQuery({
    queryKey: ["orgs"],
    queryFn: () => api<Org[]>("/api/orgs"),
    enabled: !!session.data,
  });

  // White-label: the agency's own name/logo when this host is its custom domain.
  const brand = useQuery({
    queryKey: ["branding"],
    queryFn: () =>
      api<{
        brandName: string | null;
        brandLogoUrl: string | null;
        brandColor: string | null;
      }>("/api/branding"),
    staleTime: 5 * 60_000,
  });

  // Unread conversations, shown as a count on the Inbox link. Quiet when it fails.
  const unread = useQuery({
    queryKey: [workspaceId, "inbox", "unread-count"],
    queryFn: () =>
      api<Page<Conversation>>(
        `/api/w/${workspaceId}/inbox/conversations?status=open&unread=true&limit=50`,
      ),
    enabled: !!session.data,
    refetchInterval: 30_000,
    retry: false,
  });
  const unreadCount = unread.data?.items.length ?? 0;

  useEffect(() => {
    if (!session.isPending && !session.data) router.replace("/sign-in");
  }, [session.isPending, session.data, router]);

  if (session.isPending || workspaces.isLoading)
    return (
      <div className="app-shell flex min-h-screen">
        <div className="hidden w-64 shrink-0 bg-sidebar md:block" />
        <div className="grid flex-1 content-start gap-4 p-6 md:p-10">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-72" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  if (!session.data) return null;

  const current = workspaces.data?.find((w) => w.id === workspaceId);
  const section = pathname.split("/")[3];
  const user = session.data.user;
  const signOut = async () => {
    await authClient.signOut();
    router.push("/sign-in");
  };

  // slug "" is the overview at /app/<workspace>.
  const navLink = (slug: string, label: string, Icon: LucideIcon) => {
    const active = slug ? section === slug : !section;
    return (
      <Link
        key={slug}
        href={`/app/${workspaceId}${slug ? `/${slug}` : ""}`}
        aria-current={active ? "page" : undefined}
        onClick={() => setNavOpen(false)} // closes the phone drawer; harmless elsewhere
        className={`group/nav flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
          active
            ? "bg-white/12 text-white"
            : "text-sidebar-foreground/70 hover:bg-white/7 hover:text-white"
        }`}
      >
        <Icon
          className={`size-[1.1rem] shrink-0 transition-transform duration-200 group-hover/nav:scale-110 ${active ? "text-lime" : ""}`}
          aria-hidden
        />
        {label}
        {slug === "inbox" && unreadCount > 0 && (
          <span
            className="tabular ml-auto grid min-w-5 place-items-center rounded-full bg-signal px-1.5 text-[0.68rem] leading-5 font-bold text-white"
            title={`${unreadCount} unread`}
          >
            <span aria-hidden>{unreadCount > 99 ? "99+" : unreadCount}</span>
            <span className="sr-only">, {unreadCount} unread</span>
          </span>
        )}
      </Link>
    );
  };

  const navList = (
    <nav aria-label="Main" className="grid gap-5">
      <div className="grid gap-0.5">
        {navLink("", "Dashboard", LayoutDashboard)}
      </div>
      {NAV.map((g) => (
        <div key={g.group} className="grid gap-0.5">
          <div className="px-3 pb-1 text-[0.7rem] font-bold tracking-[0.08em] text-sidebar-foreground/50 uppercase">
            {g.group}
          </div>
          {g.items.map(([slug, label, Icon]) => navLink(slug, label, Icon))}
        </div>
      ))}
      <div className="grid gap-0.5 border-t border-sidebar-border pt-3">
        {navLink("settings", "Settings", Settings)}
      </div>
    </nav>
  );

  const logo = (
    <Link
      href={`/app/${workspaceId}`}
      className="flex items-center gap-2 text-sidebar-foreground"
      style={
        brand.data?.brandColor ? { color: brand.data.brandColor } : undefined
      }
    >
      {brand.data?.brandLogoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- the logo is an arbitrary customer URL
        <img src={brand.data.brandLogoUrl} alt="" className="h-6 w-auto" />
      ) : null}
      {brand.data?.brandName ? (
        <span className="text-lg font-extrabold tracking-[-0.02em]">
          {brand.data.brandName}
        </span>
      ) : (
        <Wordmark />
      )}
    </Link>
  );

  // Owners and admins of this sub-account's agency may add sub-accounts and open the agency view.
  const canManage = !!orgs.data?.some(
    (o) => o.id === current?.organizationId && o.role !== "member",
  );

  const createSubAccount = async () => {
    if (!current) return;
    const name = await prompt({
      title: "Create sub-account",
      description:
        "A separate space for one client or brand, with its own contacts, deals, mailboxes and settings.",
      label: "Sub-account name",
      placeholder: "e.g. Acme Plumbing",
      confirmLabel: "Create sub-account",
    });
    if (!name) return;
    try {
      const ws = await api<Workspace>(
        `/api/orgs/${current.organizationId}/workspaces`,
        { body: { name } },
      );
      await qc.invalidateQueries({ queryKey: ["workspaces"] });
      void qc.invalidateQueries({ queryKey: ["agency"] });
      router.push(`/app/${ws.id}/${section ?? ""}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const switcher = (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Sub-account"
        className="flex w-full items-center gap-3 rounded-lg bg-white/7 px-3 py-2 text-left transition-colors outline-none hover:bg-white/12 focus-visible:ring-3 focus-visible:ring-white/40 data-popup-open:bg-white/12"
      >
        <Avatar
          name={current?.name}
          className="size-8 rounded-lg bg-white/15 text-white"
        />
        <span className="grid min-w-0 flex-1">
          <span className="text-[0.65rem] font-bold tracking-[0.08em] text-sidebar-foreground/55 uppercase">
            Sub-account
          </span>
          <span className="truncate text-sm font-semibold text-white">
            {current?.name ?? "Unknown sub-account"}
          </span>
        </span>
        <ChevronsUpDown
          className="size-4 shrink-0 text-sidebar-foreground/55"
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Switch sub-account</DropdownMenuLabel>
          {workspaces.data?.map((w) => (
            <DropdownMenuItem
              key={w.id}
              onClick={() => router.push(`/app/${w.id}/${section ?? ""}`)}
            >
              <Avatar
                name={w.name}
                className="size-6 rounded-md text-[0.62rem]"
              />
              <span className="truncate">{w.name}</span>
              {w.id === workspaceId && (
                <Check className="ml-auto" aria-hidden />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {canManage && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/app/agency")}>
              <Building2 aria-hidden />
              Agency view
            </DropdownMenuItem>
            <DropdownMenuItem onClick={createSubAccount}>
              <Plus aria-hidden />
              Create sub-account
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const paletteItems: PaletteItem[] = [
    {
      id: "p-dashboard",
      label: "Dashboard",
      hint: "Overview",
      icon: LayoutDashboard,
      href: `/app/${workspaceId}`,
    },
    ...NAV.flatMap((g) =>
      g.items.map(([slug, label, Icon]) => ({
        id: `p-${slug}`,
        label,
        hint: g.group,
        icon: Icon,
        href: `/app/${workspaceId}/${slug}`,
      })),
    ),
    {
      id: "p-settings",
      label: "Settings",
      hint: "Team, plan, integrations",
      icon: Settings,
      href: `/app/${workspaceId}/settings`,
    },
    ...QUICK_ADD.map(([label, slug, Icon]) => ({
      id: `a-${slug}`,
      label: `Add ${label.toLowerCase()}`,
      hint: "Quick action",
      icon: Icon,
      href: `/app/${workspaceId}/${slug}?new=1`,
    })),
  ];

  return (
    <div className="app-shell flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto bg-sidebar p-4 text-sidebar-foreground md:flex">
        {logo}
        {switcher}
        {navList}
        <div className="mt-auto flex items-center gap-3 border-t border-sidebar-border pt-4 text-sm">
          <Avatar
            name={user.name}
            email={user.email}
            className="bg-white/15 text-white"
          />
          <span className="grid min-w-0 flex-1">
            <span className="truncate font-semibold text-white">
              {user.name || user.email.split("@")[0]}
            </span>
            <span
              className="truncate text-xs text-sidebar-foreground/60"
              title={user.email}
            >
              {user.email}
            </span>
          </span>
          <button
            type="button"
            aria-label="Sign out"
            title="Sign out"
            onClick={signOut}
            className="grid size-8 place-items-center rounded-lg text-sidebar-foreground/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b bg-background">
          <div className="mx-auto flex h-14 w-full max-w-[2000px] items-center gap-2 px-3 md:px-8">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open menu"
              onClick={() => setNavOpen(true)}
            >
              <Menu />
            </Button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-9 w-full min-w-0 max-w-md items-center gap-2.5 rounded-lg border border-input bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <Search className="size-4" aria-hidden />
              <span className="truncate">Search or jump to…</span>
              <kbd className="ml-auto hidden rounded-md border px-1.5 py-0.5 text-[0.7rem] sm:inline">
                Ctrl K
              </kbd>
            </button>
            <div className="ml-auto flex items-center gap-1">
              <Button
                render={<Link href={`/app/${workspaceId}/inbox`} />}
                variant="ghost"
                size="icon"
                aria-label={
                  unreadCount > 0
                    ? `Notifications, ${unreadCount} unread`
                    : "Notifications"
                }
                className="relative"
              >
                <Bell aria-hidden />
                {unreadCount > 0 && (
                  <span
                    aria-hidden
                    className="absolute top-1 right-1 size-2 rounded-full bg-signal ring-2 ring-background"
                  />
                )}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="default" className="gap-1.5" />}
                >
                  <Plus aria-hidden />
                  <span className="hidden sm:inline">Quick add</span>
                  <span className="sr-only sm:hidden">Quick add</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Create new</DropdownMenuLabel>
                    {QUICK_ADD.map(([label, slug, Icon]) => (
                      <DropdownMenuItem
                        key={slug}
                        onClick={() =>
                          router.push(`/app/${workspaceId}/${slug}?new=1`)
                        }
                      >
                        <Icon aria-hidden />
                        {label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <ThemeSwitch />
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Avatar name={user.name} email={user.email} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="grid">
                      <span className="truncate font-semibold text-foreground">
                        {user.name}
                      </span>
                      <span className="truncate">{user.email}</span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push(`/app/${workspaceId}/settings`)}
                  >
                    <Settings aria-hidden />
                    Workspace settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut aria-hidden />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-8 [&_h1]:text-[1.9rem] [&_h1]:leading-none [&_h1]:font-extrabold [&_h1]:tracking-[-0.02em] [&_h1]:font-stretch-condensed">
          {/* One content width for every page, so nothing hugs the left edge or floats off-centre. */}
          <div className="mx-auto w-full max-w-[2000px]">{children}</div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        workspaceId={workspaceId}
        items={paletteItems}
      />

      {/* Phones: the same navigation, in a drawer. */}
      <Dialog open={navOpen} onOpenChange={setNavOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-0 left-0 h-full max-h-none w-72 max-w-[85vw] translate-x-0 translate-y-0 content-start gap-5 overflow-y-auto rounded-none bg-sidebar p-4 text-sidebar-foreground ring-0 sm:max-w-72"
        >
          <DialogTitle className="sr-only">Menu</DialogTitle>
          {logo}
          {switcher}
          {navList}
          <button
            type="button"
            onClick={signOut}
            className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-white/7 hover:text-white"
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
