"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { removeStoredChats } from "@/lib/chatStorage";
import { fetchProcessedDocument, resetProcessedDocument } from "@/lib/documentClient";
import type { ProcessDocumentResponse } from "@/lib/types";

import { UploadStatus } from "./UploadStatus";

type UploadState = "idle" | "ready" | "processing" | "complete" | "error";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_EXTENSIONS = new Set(["pdf", "txt"]);
const SUPPORTED_MIME_TYPES = new Set(["application/pdf", "text/plain", "application/octet-stream", ""]);

export function FileUpload() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<UploadState>("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ProcessDocumentResponse | null>(null);
  const [hasStoredDocument, setHasStoredDocument] = useState(false);
  const processing = status === "processing";
  const canChat = hasStoredDocument && !processing;

  useEffect(() => {
    // A document from an earlier visit can still be open on the server.
    fetchProcessedDocument()
      .then(({ document }) => {
        if (document) setHasStoredDocument(true);
      })
      .catch(() => undefined);
  }, []);

  function handleFileSelection(nextFile: File | null) {
    if (processing) return;

    setError("");
    setResult(null);

    if (!nextFile) {
      setFile(null);
      setStatus("idle");
      return;
    }

    const validationError = validateFile(nextFile);

    if (validationError) {
      setFile(null);
      setStatus("error");
      setError(validationError);
      return;
    }

    setFile(nextFile);
    setStatus("ready");
  }

  async function processDocument() {
    if (!file) {
      setStatus("error");
      setError("Choose a PDF or TXT file before processing.");
      return;
    }

    setStatus("processing");
    setError("");

    const body = new FormData();
    body.append("file", file);

    try {
      const response = await fetch("/api/process-document", {
        method: "POST",
        body,
      });
      const data = (await response.json().catch(() => ({}))) as Partial<ProcessDocumentResponse> & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Document processing failed.");
      }

      removeStoredChats();
      setHasStoredDocument(true);
      setResult(data as ProcessDocumentResponse);
      setStatus("complete");
    } catch (caughtError) {
      setStatus("error");
      setError(caughtError instanceof Error ? caughtError.message : "Document processing failed.");
    }
  }

  async function resetDocument() {
    try {
      await resetProcessedDocument();
    } catch {
      setError("The document could not be reset. Check the connection and try again.");
      return;
    }

    setHasStoredDocument(false);
    setFile(null);
    setResult(null);
    setError("");
    setStatus("idle");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
        <label
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFileSelection(event.dataTransfer.files.item(0));
          }}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition ${
            processing ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/40"
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white">
            PDF
          </span>
          <span className="mt-5 text-lg font-semibold text-slate-950">Drop a document here or browse</span>
          <span className="mt-2 text-sm text-slate-600">Supports PDF and TXT files up to {formatBytes(MAX_FILE_SIZE_BYTES)}</span>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="sr-only"
            disabled={processing}
            onChange={(event) => handleFileSelection(event.target.files?.item(0) ?? null)}
          />
        </label>

        {file ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-semibold text-slate-950">Selected file</p>
            <div className="mt-3 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <p>
                <span className="font-medium text-slate-800">Name:</span> {file.name}
              </p>
              <p>
                <span className="font-medium text-slate-800">Size:</span> {formatBytes(file.size)}
              </p>
              <p>
                <span className="font-medium text-slate-800">Type:</span> {file.type || getExtension(file.name).toUpperCase()}
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={processDocument}
            disabled={!file || processing}
            className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {processing ? "Processing..." : "Process Document"}
          </button>
          <Link
            href="/chat"
            aria-disabled={!canChat}
            className={`inline-flex items-center justify-center rounded-full border px-5 py-3 text-sm font-semibold shadow-sm transition ${
              canChat
                ? "border-slate-300 bg-white text-slate-800 hover:border-slate-400"
                : "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
            }`}
          >
            Start Chat
          </Link>
          <button
            type="button"
            onClick={resetDocument}
            disabled={processing}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reset document
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <UploadStatus
          status={status}
          fileName={result?.document.name ?? file?.name}
          chunkCount={result?.document.totalChunks}
          error={error}
        />

        {result ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Extracted text preview</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-950">{result.document.name}</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {result.document.totalChunks} chunks
              </span>
            </div>
            <pre className="mt-5 max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              {result.textPreview}
              {result.textPreview.length >= 1400 ? "..." : ""}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function validateFile(file: File) {
  const extension = getExtension(file.name);

  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    return "Unsupported file type. Upload a PDF or TXT file.";
  }

  if (!SUPPORTED_MIME_TYPES.has(file.type)) {
    return "Unsupported file type. Upload a PDF or TXT file.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File is too large. The local demo limit is ${formatBytes(MAX_FILE_SIZE_BYTES)}.`;
  }

  return null;
}

function getExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";

  const sizes = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, index);

  return `${value.toFixed(index === 0 ? 0 : 1)} ${sizes[index]}`;
}
