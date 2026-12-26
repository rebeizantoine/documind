"use client";

import { useState, type ChangeEvent } from "react";
import { AlertCircle, Loader2, Upload } from "lucide-react";
import { api, errorMessage } from "@/services/api";

export default function DocumentUpload({
  onUploaded,
}: {
  onUploaded: (documentId: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);

    try {
      const { documentId } = await api.uploadDocument(file);
      onUploaded(documentId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
      // Lets the user pick the same file again after an error.
      input.value = "";
    }
  };

  return (
    <div>
      <label
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 p-10 transition-colors focus-within:ring-2 focus-within:ring-blue-500 ${
          uploading
            ? "pointer-events-none bg-slate-50"
            : "cursor-pointer hover:border-blue-400"
        }`}
      >
        <input
          type="file"
          accept=".pdf,.txt"
          className="sr-only"
          onChange={handleChange}
          disabled={uploading}
        />
        {uploading ? (
          <Loader2
            aria-hidden
            className="mb-4 h-10 w-10 animate-spin text-blue-500"
          />
        ) : (
          <Upload aria-hidden className="mb-4 h-10 w-10 text-slate-400" />
        )}
        <span className="font-semibold text-slate-700">
          {uploading ? "Processing your document…" : "Upload a document"}
        </span>
        <span className="mt-1 text-sm text-slate-500">
          PDF or TXT, up to 5 MB
        </span>
      </label>

      {error && (
        <p
          role="alert"
          className="mt-3 flex items-center gap-2 text-sm text-red-700"
        >
          <AlertCircle aria-hidden className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
