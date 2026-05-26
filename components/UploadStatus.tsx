type UploadState = "idle" | "ready" | "processing" | "complete" | "error";

type UploadStatusProps = {
  status: UploadState;
  fileName?: string;
  chunkCount?: number;
  error?: string;
};

const statusCopy: Record<UploadState, { title: string; description: string; dot: string }> = {
  idle: {
    title: "Waiting for a document",
    description: "Choose a PDF or TXT file up to 10MB.",
    dot: "bg-slate-300",
  },
  ready: {
    title: "Ready to process",
    description: "Click Process Document to extract text and generate embeddings.",
    dot: "bg-indigo-500",
  },
  processing: {
    title: "Processing document",
    description: "Extracting text, creating chunks, and generating embeddings.",
    dot: "bg-amber-500 animate-pulse",
  },
  complete: {
    title: "Document processed",
    description: "The document is ready for source-grounded chat.",
    dot: "bg-emerald-500",
  },
  error: {
    title: "Processing failed",
    description: "Review the error and try another file.",
    dot: "bg-rose-500",
  },
};

export function UploadStatus({ status, fileName, chunkCount, error }: UploadStatusProps) {
  const copy = statusCopy[status];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className={`mt-1.5 h-3 w-3 rounded-full ${copy.dot}`} />
        <div>
          <h2 className="font-semibold text-slate-950">{copy.title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{copy.description}</p>
          {fileName ? <p className="mt-3 text-sm font-medium text-slate-800">File: {fileName}</p> : null}
          {typeof chunkCount === "number" ? <p className="mt-1 text-sm text-slate-600">Chunks created: {chunkCount}</p> : null}
          {error ? <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
