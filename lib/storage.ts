import type { DocumentChunk, ProcessedDocument, PublicDocumentChunk } from "./types";

export type DocumentSession = {
  document: ProcessedDocument;
  chunks: DocumentChunk[];
  lastSimilarityScores: Record<string, number>;
  lastUsedAt: number;
};

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_SESSIONS = 50;

const globalForStore = globalThis as typeof globalThis & {
  __aiDocumentChatSessions?: Map<string, DocumentSession>;
};

// Every browser session has its own document, so visitors cannot reach each other's uploads.
function getSessions() {
  globalForStore.__aiDocumentChatSessions ??= new Map();

  const sessions = globalForStore.__aiDocumentChatSessions;
  const oldestAllowed = Date.now() - SESSION_TTL_MS;

  for (const [sessionId, session] of sessions) {
    if (session.lastUsedAt < oldestAllowed) sessions.delete(sessionId);
  }

  return sessions;
}

export function getDocumentSession(sessionId: string | undefined) {
  if (!sessionId) return null;

  const session = getSessions().get(sessionId);

  if (!session) return null;

  session.lastUsedAt = Date.now();
  return session;
}

export function saveDocumentSession(
  currentSessionId: string | undefined,
  document: ProcessedDocument,
  chunks: DocumentChunk[],
) {
  const sessions = getSessions();
  // Only continue a session that this server created. Never adopt an ID sent by the client.
  const sessionId = currentSessionId && sessions.has(currentSessionId) ? currentSessionId : crypto.randomUUID();
  const session: DocumentSession = { document, chunks, lastSimilarityScores: {}, lastUsedAt: Date.now() };

  sessions.set(sessionId, session);

  if (sessions.size > MAX_SESSIONS) {
    const [oldestSessionId] = [...sessions].sort(([, a], [, b]) => a.lastUsedAt - b.lastUsedAt)[0];
    sessions.delete(oldestSessionId);
  }

  return { sessionId, session };
}

export function deleteDocumentSession(sessionId: string | undefined) {
  if (sessionId) getSessions().delete(sessionId);
}

export function getPublicChunks(session: DocumentSession): PublicDocumentChunk[] {
  return session.chunks.map((chunk) => ({
    id: chunk.id,
    documentName: chunk.documentName,
    pageNumber: chunk.pageNumber,
    chunkIndex: chunk.chunkIndex,
    content: chunk.content,
    createdAt: chunk.createdAt,
    similarityScore: session.lastSimilarityScores[chunk.id] ?? null,
  }));
}
