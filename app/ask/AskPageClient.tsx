"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AnswerCard from "@/app/components/chat/AnswerCard";
import { api, errorMessage, type Answer } from "@/services/api";

const MAX_QUESTION_LENGTH = 1000;

export default function AskPageClient() {
  const documentId = useSearchParams().get("documentId");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async (event: FormEvent) => {
    event.preventDefault();
    if (!documentId) return;

    setError(null);
    setAnswer(null);
    setLoading(true);

    try {
      setAnswer(await api.askQuestion({ documentId, question }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 pt-28 pb-16">
      <Link href="/dashboard" className="text-sm text-blue-700 hover:underline">
        ← All documents
      </Link>
      <h1 className="mt-4 mb-8 text-3xl font-bold text-slate-900">
        Ask your document
      </h1>

      {!documentId ? (
        <p className="text-slate-600">
          Choose a document from your list to ask about it.
        </p>
      ) : (
        <div className="space-y-8">
          <form onSubmit={handleAsk}>
            <label htmlFor="question" className="mb-2 block font-medium">
              Your question
            </label>
            <textarea
              id="question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={MAX_QUESTION_LENGTH}
              placeholder="What are the main points?"
              className="h-32 w-full resize-none rounded-xl border border-slate-300 p-4 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="mt-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:bg-slate-400"
            >
              {loading ? "Thinking…" : "Ask"}
            </button>
          </form>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <div aria-live="polite">
            {loading && (
              <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
            )}
            {answer && <AnswerCard {...answer} />}
          </div>
        </div>
      )}
    </main>
  );
}
