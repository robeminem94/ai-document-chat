import type { PublicDocumentChunk } from "@/lib/types";

export function ChunkCard({ chunk }: { chunk: PublicDocumentChunk }) {
  const score = typeof chunk.similarityScore === "number" ? `${(chunk.similarityScore * 100).toFixed(1)}%` : null;

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Chunk {chunk.chunkIndex + 1}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {chunk.documentName}
            {chunk.pageNumber ? ` · Page ${chunk.pageNumber}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {score ? (
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              Similarity {score}
            </span>
          ) : null}
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
            {new Date(chunk.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
      <p className="mt-5 whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
        {chunk.content}
      </p>
    </article>
  );
}
