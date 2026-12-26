"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Trash2 } from "lucide-react";
import { api, errorMessage, type DocumentSummary } from "@/services/api";

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" });

export default function DocumentList() {
  const [documents, setDocuments] = useState<DocumentSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    api.listDocuments().then(
      (result) => {
        if (!ignore) setDocuments(result);
      },
      (err) => {
        if (!ignore) setError(errorMessage(err));
      },
    );

    return () => {
      ignore = true;
    };
  }, []);

  const handleDelete = async ({ _id, filename }: DocumentSummary) => {
    if (!window.confirm(`Delete "${filename}"? This can't be undone.`)) return;

    setError(null);
    setDeletingId(_id);

    try {
      await api.deleteDocument(_id);
      setDocuments((current) => current?.filter((d) => d._id !== _id) ?? null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-labelledby="documents-heading">
      <h2 id="documents-heading" className="mb-4 text-xl font-bold">
        Your documents
      </h2>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {!documents && !error && (
        <p role="status" className="text-slate-500">
          Loading…
        </p>
      )}

      {documents?.length === 0 && (
        <p className="text-slate-500">
          Nothing here yet. Upload a document to ask your first question.
        </p>
      )}

      {documents && documents.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {documents.map((document) => (
            <li key={document._id} className="flex items-center gap-4 p-4">
              <FileText
                aria-hidden
                className="h-5 w-5 shrink-0 text-blue-600"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/ask?documentId=${document._id}`}
                  className="block truncate font-medium hover:text-blue-700 hover:underline"
                >
                  {document.filename}
                </Link>
                <p className="text-sm text-slate-500">
                  {formatDate(document.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(document)}
                disabled={deletingId === document._id}
                aria-label={`Delete ${document.filename}`}
                className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
