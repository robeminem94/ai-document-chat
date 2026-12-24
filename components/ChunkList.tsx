"use client";

import { useEffect, useState } from "react";

import { fetchProcessedDocument, resetProcessedDocument } from "@/lib/documentClient";
import type { ProcessedDocument, PublicDocumentChunk } from "@/lib/types";

import { ChunkCard } from "./ChunkCard";
import { EmptyState } from "./EmptyState";
import { LoadError } from "./LoadError";

type FailedAction = "load" | "reset";

const errorMessages: Record<FailedAction, string> = {
  load: "The document could not be loaded. Check the connection and try again.",
  reset: "The document could not be reset. Check the connection and try again.",
};

export function ChunkList() {
  const [documentInfo, setDocumentInfo] = useState<ProcessedDocument | null>(null);
  const [chunks, setChunks] = useState<PublicDocumentChunk[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [failedAction, setFailedAction] = useState<FailedAction | null>(null);

  useEffect(() => {
    void loadChunks();
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredChunks = normalizedQuery
    ? chunks.filter((chunk) => {
        return (
          chunk.content.toLowerCase().includes(normalizedQuery) ||
          chunk.documentName.toLowerCase().includes(normalizedQuery) ||
          String(chunk.chunkIndex + 1).includes(normalizedQuery)
        );
      })
    : chunks;

  async function loadChunks() {
    setLoading(true);
    setFailedAction(null);

    try {
      const data = await fetchProcessedDocument();
      setDocumentInfo(data.document);
      setChunks(data.chunks);
    } catch {
      setFailedAction("load");
    } finally {
      setLoading(false);
    }
  }

  async function resetDocument() {
    setFailedAction(null);

    try {
      await resetProcessedDocument();
      setDocumentInfo(null);
      setChunks([]);
      setQuery("");
    } catch {
      setFailedAction("reset");
    }
  }

  // "Try again" repeats the action that failed, not just a reload.
  const errorNotice = failedAction ? (
    <LoadError
      message={errorMessages[failedAction]}
      onRetry={() => void (failedAction === "reset" ? resetDocument() : loadChunks())}
    />
  ) : null;

  if (loading) {
    return <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">Loading source chunks...</div>;
  }

  if (!documentInfo && errorNotice) {
    return errorNotice;
  }

  if (!documentInfo) {
    return (
      <EmptyState
        title="No chunks to inspect"
        description="Upload and process a document to see the searchable chunks used for retrieval."
        actionHref="/upload"
        actionLabel="Upload a document"
      />
    );
  }

  return (
    <div className="space-y-6">
      {errorNotice}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">{documentInfo.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{documentInfo.totalChunks} chunks available for vector search</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadChunks()}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={resetDocument}
              className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Reset document
            </button>
          </div>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search chunks by text, document name, or chunk number..."
          className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
        />
      </div>

      <div className="space-y-4">
        {filteredChunks.length > 0 ? (
          filteredChunks.map((chunk) => <ChunkCard key={chunk.id} chunk={chunk} />)
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-8 text-center text-slate-600">
            No chunks match your search.
          </div>
        )}
      </div>
    </div>
  );
}
