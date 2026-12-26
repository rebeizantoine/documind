import type { Metadata } from "next";
import { Suspense } from "react";
import RequireAuth from "../components/auth/RequireAuth";
import AskPageClient from "./AskPageClient";

export const metadata: Metadata = { title: "Ask a question | DocuMind" };

export default function AskPage() {
  return (
    <RequireAuth>
      <Suspense>
        <AskPageClient />
      </Suspense>
    </RequireAuth>
  );
}
