"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { api, authClient, type Org, type Workspace } from "@/lib/api";

// Entry point after sign-in: send the user to their first workspace.
export default function AppIndex() {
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
  const orgs = useQuery({
    queryKey: ["orgs"],
    queryFn: () => api<Org[]>("/api/orgs"),
    enabled: !!session.data,
  });

  useEffect(() => {
    const first = workspaces.data?.[0];
    if (!first || (!orgs.data && !orgs.isError)) return;
    // An agency with several clients lands on its sub-accounts, like an agency owner expects.
    const runsAgency = orgs.data?.some((o) => o.role !== "member");
    router.replace(
      runsAgency && workspaces.data!.length > 1
        ? "/app/agency"
        : `/app/${first.id}`,
    );
  }, [workspaces.data, orgs.data, orgs.isError, router]);

  if (workspaces.data?.length === 0)
    return <p className="p-6">You do not belong to any workspace yet.</p>;
  return <p className="p-6 text-muted-foreground">Loading…</p>;
}
