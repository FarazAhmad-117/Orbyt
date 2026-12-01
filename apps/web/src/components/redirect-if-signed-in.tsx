"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/api";

/** The public home page is for visitors: someone who is already signed in goes straight to their app. */
export function RedirectIfSignedIn() {
  const router = useRouter();
  const session = authClient.useSession();
  useEffect(() => {
    if (session.data) router.replace("/app");
  }, [session.data, router]);
  return null;
}
