import { getOpenAIClient } from "./openai";
import type { ConfidenceLevel, RAGAnswer, RetrievedChunk, SourceSnippet } from "./types";

const DEFAULT_CHAT_MODEL = "gpt-4o-mini";
const NOT_FOUND_ANSWER = "I could not find this information in the uploaded document.";

const SYSTEM_PROMPT = `You are a careful Retrieval-Augmented Generation assistant.

Rules:
- Only answer based on the provided document chunks.
- If the document chunks do not contain the answer, say exactly: "${NOT_FOUND_ANSWER}"
- Do not invent facts.
- Do not use outside knowledge unless explicitly marked as general explanation.
- Keep answers clear, useful, and written in simple language.
- Include source snippets that support the answer, copied word for word from the chunk content.
- Use only chunk IDs from the provided chunks.
- When you received only part of the document and the question is about the whole document, such as a summary, say that the answer covers only those parts.
- Confidence should be High only when the sources clearly answer the question.
- Confidence should be Low when the answer is incomplete, uncertain, or unavailable.

Return valid JSON only in this exact shape:
{
  "answer": "",
  "confidence": "Low | Medium | High",
  "isFullySupportedBySources": true,
  "sources": [
    {
      "chunkId": "",
      "snippet": "",
      "relevanceReason": ""
    }
  ],
  "followUpQuestions": [""]
}`;

export async function generateGroundedAnswer(question: string, relevantChunks: RetrievedChunk[], totalChunks: number) {
  if (relevantChunks.length === 0) {
    return createUnsupportedAnswer();
  }

  const client = getOpenAIClient();
  const model = process.env.OPENAI_CHAT_MODEL ?? DEFAULT_CHAT_MODEL;
  const completion = await client.chat.completions.create({
    model,
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: buildGroundedAnswerPrompt(question, relevantChunks, totalChunks),
      },
    ],
  });

  const rawContent = completion.choices[0]?.message?.content;

  if (!rawContent) {
    return createUnsupportedAnswer();
  }

  try {
    return normalizeRAGAnswer(JSON.parse(rawContent), relevantChunks);
  } catch {
    return createUnsupportedAnswer();
  }
}

function buildGroundedAnswerPrompt(question: string, relevantChunks: RetrievedChunk[], totalChunks: number) {
  const context = relevantChunks
    .map((chunk) => {
      return [
        `Chunk ID: ${chunk.id}`,
        `Document: ${chunk.documentName}`,
        `Chunk index: ${chunk.chunkIndex}`,
        `Page number: ${chunk.pageNumber ?? "unknown"}`,
        `Similarity score: ${chunk.similarityScore.toFixed(4)}`,
        "Content:",
        chunk.content,
      ].join("\n");
    })
    .join("\n\n---\n\n");

  return `Question:\n${question}\n\nRelevant document chunks (${relevantChunks.length} of ${totalChunks} in the document):\n${context}`;
}

function normalizeRAGAnswer(parsed: unknown, relevantChunks: RetrievedChunk[]): RAGAnswer {
  const value = isRecord(parsed) ? parsed : {};
  const answer = typeof value.answer === "string" && value.answer.trim() ? value.answer.trim() : NOT_FOUND_ANSWER;
  const unavailable = answer === NOT_FOUND_ANSWER;
  const partlyUnavailable = !unavailable && answer.includes(NOT_FOUND_ANSWER);
  const { sources, verifiedCount } = normalizeSources(value.sources, relevantChunks, unavailable);
  const confidence = normalizeConfidence(value.confidence, unavailable, partlyUnavailable, verifiedCount);
  const isFullySupportedBySources = unavailable
    ? false
    : typeof value.isFullySupportedBySources === "boolean"
      ? value.isFullySupportedBySources && verifiedCount > 0
      : verifiedCount > 0;

  return {
    answer,
    confidence,
    isFullySupportedBySources,
    sources,
    followUpQuestions: normalizeFollowUps(value.followUpQuestions),
  };
}

function normalizeSources(
  sources: unknown,
  relevantChunks: RetrievedChunk[],
  unavailable: boolean,
): { sources: SourceSnippet[]; verifiedCount: number } {
  const normalizedSources: SourceSnippet[] = [];
  let verifiedCount = 0;

  if (unavailable || !Array.isArray(sources)) return { sources: normalizedSources, verifiedCount };

  for (const source of sources.filter(isRecord)) {
    const chunk = relevantChunks.find((item) => item.id === source.chunkId);

    if (!chunk) continue;

    // The model only points at a passage. Everything shown as document text comes from the stored chunk.
    const quote = typeof source.snippet === "string" ? findQuoteInChunk(source.snippet, chunk.content) : null;

    if (quote) verifiedCount += 1;

    normalizedSources.push({
      chunkId: chunk.id,
      chunkIndex: chunk.chunkIndex,
      pageNumber: chunk.pageNumber ?? null,
      snippet: quote ?? chunk.content.slice(0, 320),
      relevanceReason:
        quote && typeof source.relevanceReason === "string" && source.relevanceReason.trim()
          ? source.relevanceReason.trim().slice(0, 280)
          : "This chunk was retrieved as relevant to the question.",
    });

    if (normalizedSources.length === 5) break;
  }

  return { sources: normalizedSources, verifiedCount };
}

function findQuoteInChunk(snippet: string, content: string) {
  const words = snippet
    .trim()
    .replace(/^(?:["'“”‘’…]|\.{3})+|(?:["'“”‘’…]|\.{3})+$/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return null;

  // Match word for word, but ignore differences in whitespace and line breaks.
  const pattern = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
  const match = new RegExp(pattern).exec(content);

  return match ? match[0].slice(0, 700) : null;
}

function normalizeConfidence(
  confidence: unknown,
  unavailable: boolean,
  partlyUnavailable: boolean,
  verifiedCount: number,
): ConfidenceLevel {
  if (unavailable || verifiedCount === 0) return "Low";
  if (partlyUnavailable && confidence === "High") return "Medium";
  if (confidence === "High" || confidence === "Medium" || confidence === "Low") return confidence;
  return "Medium";
}

function normalizeFollowUps(followUps: unknown) {
  if (!Array.isArray(followUps)) return [];

  return followUps
    .filter((question): question is string => typeof question === "string" && question.trim().length > 0)
    .map((question) => question.trim())
    .slice(0, 3);
}

function createUnsupportedAnswer(): RAGAnswer {
  return {
    answer: NOT_FOUND_ANSWER,
    confidence: "Low",
    isFullySupportedBySources: false,
    sources: [],
    followUpQuestions: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
