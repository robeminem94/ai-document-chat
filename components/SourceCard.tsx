import type { SourceSnippet } from "@/lib/types";

type SourceCardProps = {
  source: SourceSnippet;
  documentName?: string;
};

export function SourceCard({ source, documentName = "Uploaded document" }: SourceCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-950">{documentName}</p>
          <p className="mt-1 text-xs text-slate-500">
            Chunk {source.chunkIndex + 1}
            {source.pageNumber ? ` · Page ${source.pageNumber}` : ""}
          </p>
        </div>
        <span className="w-fit rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
          Source
        </span>
      </div>
      <blockquote className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700">
        “{source.snippet}”
      </blockquote>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        <span className="font-semibold text-slate-800">Why relevant:</span> {source.relevanceReason}
      </p>
    </article>
  );
}
