import type { DocumentChunk, ProcessedDocument, PublicDocumentChunk } from "./types";

type DocumentStore = {
  document: ProcessedDocument | null;
  chunks: DocumentChunk[];
  lastSimilarityScores: Record<string, number>;
};

const globalForStore = globalThis as typeof globalThis & {
  __aiDocumentChatStore?: DocumentStore;
};

function getStore() {
  if (!globalForStore.__aiDocumentChatStore) {
    globalForStore.__aiDocumentChatStore = {
      document: null,
      chunks: [],
      lastSimilarityScores: {},
    };
  }

  return globalForStore.__aiDocumentChatStore;
}

export function setProcessedDocument(document: ProcessedDocument, chunks: DocumentChunk[]) {
  const store = getStore();

  store.document = document;
  store.chunks = chunks;
  store.lastSimilarityScores = {};
}

export function getProcessedDocument() {
  return getStore().document;
}

export function getStoredChunks() {
  return getStore().chunks;
}

export function getPublicChunks(): PublicDocumentChunk[] {
  const store = getStore();

  return store.chunks.map((chunk) => ({
    id: chunk.id,
    documentName: chunk.documentName,
    pageNumber: chunk.pageNumber,
    chunkIndex: chunk.chunkIndex,
    content: chunk.content,
    createdAt: chunk.createdAt,
    similarityScore: store.lastSimilarityScores[chunk.id] ?? null,
  }));
}

export function setSimilarityScores(scores: Record<string, number>) {
  getStore().lastSimilarityScores = scores;
}

export function clearDocumentStore() {
  const store = getStore();

  store.document = null;
  store.chunks = [];
  store.lastSimilarityScores = {};
}
