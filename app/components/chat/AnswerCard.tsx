import type { Answer } from "@/services/api";

export default function AnswerCard({ answer, sources, usage }: Answer) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-3 text-lg font-bold">Answer</h2>
      <p className="leading-relaxed whitespace-pre-wrap text-slate-800">
        {answer}
      </p>

      <details className="mt-6 border-t border-slate-100 pt-4">
        <summary className="cursor-pointer text-sm font-medium text-blue-700">
          Passages used ({sources.length})
        </summary>
        <ol className="mt-4 space-y-4">
          {sources.map((source, index) => (
            <li key={index} className="rounded-lg bg-slate-50 p-4 text-sm">
              <p className="mb-2 font-medium text-slate-600">
                {source.filename}, similarity {source.score.toFixed(2)}
              </p>
              <p className="break-words text-slate-700">{source.text}</p>
            </li>
          ))}
        </ol>
      </details>

      <p className="mt-4 text-sm text-slate-500">
        {usage.totalTokens.toLocaleString()} tokens, about $
        {usage.costUSD.toFixed(5)}
      </p>
    </article>
  );
}
