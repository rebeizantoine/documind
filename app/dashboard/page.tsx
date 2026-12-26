"use client";

import { useRouter } from "next/navigation";
import RequireAuth from "../components/auth/RequireAuth";
import DocumentList from "../components/documents/DocumentList";
import DocumentUpload from "../components/upload/DocumentUpload";

export default function DashboardPage() {
  const router = useRouter();

  return (
    <RequireAuth>
      <main className="mx-auto min-h-screen max-w-4xl space-y-12 px-4 pt-28 pb-16">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">Documents</h1>
          <p className="mt-2 text-slate-500">
            Upload a document, then ask questions about it.
          </p>
        </header>
        <DocumentUpload
          onUploaded={(id) => router.push(`/ask?documentId=${id}`)}
        />
        <DocumentList />
      </main>
    </RequireAuth>
  );
}
