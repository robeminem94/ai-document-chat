export const MAX_QUESTION_LENGTH = 2000;

export type ConfidenceLevel = "Low" | "Medium" | "High";

export type DocumentChunk = {
  id: string;
  documentName: string;
  pageNumber?: number | null;
  chunkIndex: number;
  content: string;
  embedding: number[];
  createdAt: string;
};

export type PublicDocumentChunk = Omit<DocumentChunk, "embedding"> & {
  similarityScore?: number | null;
};

export type ProcessedDocument = {
  id: string;
  name: string;
  size: number;
  type: string;
  totalChunks: number;
  createdAt: string;
};

export type SourceSnippet = {
  chunkId: string;
  chunkIndex: number;
  pageNumber?: number | null;
  snippet: string;
  relevanceReason: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  sources?: SourceSnippet[];
  confidence?: ConfidenceLevel;
  isFullySupportedBySources?: boolean;
  followUpQuestions?: string[];
  chunksUsed?: number;
  totalChunks?: number;
};

export type RAGAnswer = {
  answer: string;
  confidence: ConfidenceLevel;
  isFullySupportedBySources: boolean;
  sources: SourceSnippet[];
  followUpQuestions: string[];
};

export type ChatResponse = RAGAnswer & {
  chunksUsed: number;
  totalChunks: number;
};

export type RetrievedChunk = DocumentChunk & {
  similarityScore: number;
};

export type ProcessDocumentResponse = {
  document: ProcessedDocument;
  textPreview: string;
  chunks: PublicDocumentChunk[];
};

export type ChunksResponse = {
  document: ProcessedDocument | null;
  chunks: PublicDocumentChunk[];
};
