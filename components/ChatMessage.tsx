import type { ChatMessage as ChatMessageType } from "@/lib/types";

import { ConfidenceBadge } from "./ConfidenceBadge";
import { CopyButton } from "./CopyButton";
import { SourceCard } from "./SourceCard";

type ChatMessageProps = {
  message: ChatMessageType;
  documentName: string;
  onFollowUpClick?: (question: string) => void;
};

export function ChatMessage({ message, documentName, onFollowUpClick }: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-2xl rounded-3xl bg-slate-950 px-5 py-4 text-white shadow-sm">
          <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
          <p className="mt-2 text-xs text-slate-300">{formatTime(message.createdAt)}</p>
        </div>
      </div>
    );
  }

  return (
    <article className="max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {message.confidence ? <ConfidenceBadge confidence={message.confidence} /> : null}
          {typeof message.isFullySupportedBySources === "boolean" ? (
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                message.isFullySupportedBySources
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              Supported by document: {message.isFullySupportedBySources ? "Yes" : "No"}
            </span>
          ) : null}
        </div>
        <CopyButton text={message.content} />
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-800">{message.content}</p>
      <p className="mt-3 text-xs text-slate-400">{formatTime(message.createdAt)}</p>
      {message.chunksUsed && message.totalChunks && message.chunksUsed < message.totalChunks ? (
        <p className="mt-2 text-xs text-slate-500">
          Based on the {message.chunksUsed} most relevant of {message.totalChunks} chunks, not on the whole document.
        </p>
      ) : null}

      {message.sources && message.sources.length > 0 ? (
        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">Source snippets</h3>
          {message.sources.map((source) => (
            <SourceCard key={`${message.id}-${source.chunkId}`} source={source} documentName={documentName} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No source snippets were returned for this answer.
        </div>
      )}

      {message.followUpQuestions && message.followUpQuestions.length > 0 ? (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-950">Follow-up questions</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {message.followUpQuestions.map((followUpQuestion) => (
              <button
                key={followUpQuestion}
                type="button"
                onClick={() => onFollowUpClick?.(followUpQuestion)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-slate-950"
              >
                {followUpQuestion}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
