"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

import { getChatStorageKey, removeStoredChats } from "@/lib/chatStorage";
import { createId } from "@/lib/createId";
import { fetchProcessedDocument, resetProcessedDocument } from "@/lib/documentClient";
import {
  MAX_QUESTION_LENGTH,
  type ChatMessage as ChatMessageType,
  type ChatResponse,
  type ProcessedDocument,
} from "@/lib/types";

import { ChatMessage } from "./ChatMessage";
import { EmptyState } from "./EmptyState";
import { LoadError } from "./LoadError";

const suggestedQuestions = [
  "Summarize this document in simple language.",
  "What are the most important points?",
  "Are there any risks or warnings?",
  "What actions should I take based on this document?",
];

export function ChatInterface() {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [documentInfo, setDocumentInfo] = useState<ProcessedDocument | null>(null);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [question, setQuestion] = useState("");
  const [loadingDocument, setLoadingDocument] = useState(true);
  const [answering, setAnswering] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadDocument();
  }, []);

  useEffect(() => {
    if (!documentInfo?.id) return;

    const savedMessages = window.localStorage.getItem(getChatStorageKey(documentInfo.id));
    setMessages(savedMessages ? (JSON.parse(savedMessages) as ChatMessageType[]) : []);
  }, [documentInfo?.id]);

  useEffect(() => {
    if (!documentInfo?.id || loadingDocument) return;

    window.localStorage.setItem(getChatStorageKey(documentInfo.id), JSON.stringify(messages));
  }, [documentInfo?.id, loadingDocument, messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [answering, messages]);

  async function loadDocument() {
    try {
      const { document } = await fetchProcessedDocument();
      removeStoredChats(document?.id);
      setDocumentInfo(document);
      setError("");
      return document;
    } catch {
      setError("The document could not be loaded. Check the connection and try again.");
      return null;
    } finally {
      setLoadingDocument(false);
    }
  }

  async function askQuestion(questionOverride?: string) {
    const trimmedQuestion = (questionOverride ?? question).trim();

    if (!trimmedQuestion || answering || !documentInfo) return;

    const userMessage = createMessage("user", trimmedQuestion);
    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setQuestion("");
    setError("");
    setAnswering(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: trimmedQuestion, documentId: documentInfo.id }),
      });
      const data = (await response.json().catch(() => ({}))) as Partial<ChatResponse> & { error?: string };

      if (response.status === 409) {
        // The document was replaced or removed elsewhere, for example in another tab.
        setMessages((currentMessages) => currentMessages.filter((message) => message.id !== userMessage.id));
        setQuestion(trimmedQuestion);

        if (await loadDocument()) {
          setError("The document has changed since you opened this chat. Check the document name and ask again.");
        }

        return;
      }

      if (!response.ok) {
        throw new Error(data.error ?? "The assistant could not answer this question.");
      }

      const answer = data as ChatResponse;
      const assistantMessage: ChatMessageType = {
        id: createId(),
        role: "assistant",
        content: answer.answer,
        createdAt: new Date().toISOString(),
        confidence: answer.confidence,
        isFullySupportedBySources: answer.isFullySupportedBySources,
        sources: answer.sources,
        followUpQuestions: answer.followUpQuestions,
        chunksUsed: answer.chunksUsed,
        totalChunks: answer.totalChunks,
      };

      setMessages((currentMessages) => [...currentMessages, assistantMessage]);
    } catch (caughtError) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: createId(),
          role: "assistant",
          content: caughtError instanceof Error ? caughtError.message : "The assistant could not answer this question.",
          createdAt: new Date().toISOString(),
          confidence: "Low",
          isFullySupportedBySources: false,
          sources: [],
          followUpQuestions: [],
        },
      ]);
    } finally {
      setAnswering(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void askQuestion();
  }

  function clearChat() {
    setMessages([]);

    if (documentInfo?.id) {
      window.localStorage.removeItem(getChatStorageKey(documentInfo.id));
    }
  }

  async function resetDocument() {
    try {
      await resetProcessedDocument();
      setDocumentInfo(null);
      setMessages([]);
      setError("");
    } catch {
      setError("The document could not be reset. Check the connection and try again.");
    }
  }

  if (loadingDocument) {
    return <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">Loading document context...</div>;
  }

  if (!documentInfo && error) {
    return <LoadError message={error} onRetry={() => void loadDocument()} />;
  }

  if (!documentInfo) {
    return (
      <EmptyState
        title="No processed document yet"
        description="Upload and process a PDF or TXT file before starting a source-grounded chat."
        actionHref="/upload"
        actionLabel="Upload a document"
      />
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-soft">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-950">{documentInfo.name}</p>
          <p className="mt-1 text-sm text-slate-500">{documentInfo.totalChunks} chunks indexed for retrieval</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={clearChat}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
          >
            Clear chat
          </button>
          <Link
            href="/upload"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
          >
            Upload new document
          </Link>
          <button
            type="button"
            onClick={resetDocument}
            className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Reset document
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="border-b border-slate-200 bg-rose-50 px-5 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="grid min-h-[650px] lg:grid-cols-[1fr_310px]">
        <div className="flex min-h-[650px] flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8">
                <h2 className="text-xl font-semibold text-slate-950">Start with a document question</h2>
                <p className="mt-3 leading-7 text-slate-600">
                  The assistant will retrieve relevant chunks and answer only from the uploaded document.
                </p>
              </div>
            ) : null}

            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                documentName={documentInfo.name}
                onFollowUpClick={(followUpQuestion) => void askQuestion(followUpQuestion)}
              />
            ))}

            {answering ? (
              <div className="max-w-3xl rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                Retrieving chunks and generating a grounded answer...
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-slate-200 p-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                rows={2}
                maxLength={MAX_QUESTION_LENGTH}
                placeholder="Ask a question about the uploaded document..."
                className="min-h-16 flex-1 resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
              />
              <button
                type="submit"
                disabled={!question.trim() || answering}
                className="rounded-2xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {answering ? "Answering..." : "Ask"}
              </button>
            </div>
          </form>
        </div>

        <aside className="border-t border-slate-200 bg-slate-50 p-5 lg:border-l lg:border-t-0">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Example questions</p>
          <div className="mt-4 space-y-2">
            {suggestedQuestions.map((suggestedQuestion) => (
              <button
                key={suggestedQuestion}
                type="button"
                onClick={() => void askQuestion(suggestedQuestion)}
                disabled={answering}
                className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-left text-sm leading-6 text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {suggestedQuestion}
              </button>
            ))}
          </div>
          <Link
            href="/chunks"
            className="mt-5 inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950"
          >
            View source chunks
          </Link>
        </aside>
      </div>
    </div>
  );
}

function createMessage(role: ChatMessageType["role"], content: string): ChatMessageType {
  return {
    id: createId(),
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}
