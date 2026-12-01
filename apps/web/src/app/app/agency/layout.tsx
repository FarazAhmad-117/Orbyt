"use client";

import { useQuery } from "@tanstack/react-query";
import { Building2, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Avatar, Skeleton, ThemeSwitch } from "@/components/app-ui";
import { Wordmark } from "@/components/brand";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api, authClient, type Workspace } from "@/lib/api";

/** The agency's own space: above every sub-account, so there is one place to see and manage all of them. */
export default function AgencyShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const session = authClient.useSession();
  const workspaces = useQuery({
    queryKey: ["workspaces"],
    queryFn: () => api<Workspace[]>("/api/me/workspaces"),
    enabled: !!session.data,
  });

  useEffect(() => {
    if (!session.isPending && !session.data) router.replace("/sign-in");
  }, [session.isPending, session.data, router]);

  if (session.isPending)
    return (
      <div className="app-shell flex min-h-screen">
        <div className="hidden w-64 shrink-0 bg-sidebar md:block" />
        <div className="grid flex-1 content-start gap-4 p-6 md:p-10">
          <Skeleton className="h-9 w-48" />
        </div>
      </div>
    );
  if (!session.data) return null;

  const user = session.data.user;
  const first = workspaces.data?.[0];
  const signOut = async () => {
    await authClient.signOut();
    router.push("/sign-in");
  };

  return (
    <div className="app-shell flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto bg-sidebar p-4 text-sidebar-foreground md:flex">
        <Link
          href="/app/agency"
          className="flex items-center gap-2 text-sidebar-foreground"
        >
          <Wordmark />
        </Link>
        <span className="w-fit rounded-md bg-white/10 px-2 py-1 text-[0.65rem] font-bold tracking-[0.08em] text-white uppercase">
          Agency view
        </span>
        <nav aria-label="Agency" className="grid gap-0.5">
          <Link
            href="/app/agency"
            aria-current="page"
            className="flex items-center gap-3 rounded-lg bg-white/12 px-3 py-2 text-sm font-medium text-white"
          >
            <Building2 className="size-[1.1rem] text-lime" aria-hidden />
            Sub-accounts
          </Link>
        </nav>

        {workspaces.data && workspaces.data.length > 0 && (
          <div className="grid gap-0.5">
            <div className="px-3 pb-1 text-[0.7rem] font-bold tracking-[0.08em] text-sidebar-foreground/50 uppercase">
              Jump to
            </div>
            {workspaces.data.slice(0, 8).map((w) => (
              <Link
                key={w.id}
                href={`/app/${w.id}`}
                className="flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm text-sidebar-foreground/70 transition-colors hover:bg-white/7 hover:text-white"
              >
                <Avatar
                  name={w.name}
                  className="size-6 rounded-md bg-white/15 text-[0.62rem] text-white"
                />
                <span className="truncate">{w.name}</span>
              </Link>
            ))}
          </div>
        )}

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
            <Link
              href="/app/agency"
              aria-label="Orbyt home"
              className="md:hidden"
            >
              <Wordmark />
            </Link>
            <div className="ml-auto flex items-center gap-1">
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
                  {first && (
                    <DropdownMenuItem
                      onClick={() => router.push(`/app/${first.id}`)}
                    >
                      <Building2 aria-hidden />
                      Open a sub-account
                    </DropdownMenuItem>
                  )}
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
          <div className="mx-auto w-full max-w-[2000px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
