"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";

/**
 * Sends signed-out visitors to the login page. This only decides what to show:
 * the API checks every request itself.
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session === null) router.replace("/login");
  }, [session, router]);

  if (!session) {
    return (
      <p role="status" className="min-h-screen pt-32 text-center text-slate-500">
        Loading…
      </p>
    );
  }

  return children;
}
