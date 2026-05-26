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
- Include source snippets that support the answer.
- Use only chunk IDs from the provided chunks.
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
      "chunkIndex": 0,
      "pageNumber": null,
      "snippet": "",
      "relevanceReason": ""
    }
  ],
  "followUpQuestions": [""]
}`;

export async function generateGroundedAnswer(question: string, relevantChunks: RetrievedChunk[]) {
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
        content: buildGroundedAnswerPrompt(question, relevantChunks),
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

function buildGroundedAnswerPrompt(question: string, relevantChunks: RetrievedChunk[]) {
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

  return `Question:\n${question}\n\nRelevant document chunks:\n${context}`;
}

function normalizeRAGAnswer(parsed: unknown, relevantChunks: RetrievedChunk[]): RAGAnswer {
  const value = isRecord(parsed) ? parsed : {};
  const validChunkIds = new Set(relevantChunks.map((chunk) => chunk.id));
  const answer = typeof value.answer === "string" && value.answer.trim() ? value.answer.trim() : NOT_FOUND_ANSWER;
  const unavailable = answer.includes(NOT_FOUND_ANSWER);
  const sources = normalizeSources(value.sources, relevantChunks, validChunkIds, unavailable);
  const confidence = normalizeConfidence(value.confidence, unavailable, sources.length);
  const isFullySupportedBySources = unavailable
    ? false
    : typeof value.isFullySupportedBySources === "boolean"
      ? value.isFullySupportedBySources && sources.length > 0
      : sources.length > 0;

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
  validChunkIds: Set<string>,
  unavailable: boolean,
): SourceSnippet[] {
  if (unavailable || !Array.isArray(sources)) return [];

  return sources
    .filter(isRecord)
    .filter((source) => typeof source.chunkId === "string" && validChunkIds.has(source.chunkId))
    .slice(0, 5)
    .map((source) => {
      const chunk = relevantChunks.find((item) => item.id === source.chunkId);

      return {
        chunkId: source.chunkId as string,
        chunkIndex: typeof source.chunkIndex === "number" ? source.chunkIndex : (chunk?.chunkIndex ?? 0),
        pageNumber: typeof source.pageNumber === "number" ? source.pageNumber : (chunk?.pageNumber ?? null),
        snippet:
          typeof source.snippet === "string" && source.snippet.trim()
            ? source.snippet.trim().slice(0, 700)
            : (chunk?.content.slice(0, 320) ?? ""),
        relevanceReason:
          typeof source.relevanceReason === "string" && source.relevanceReason.trim()
            ? source.relevanceReason.trim().slice(0, 280)
            : "This chunk was retrieved as relevant to the question.",
      };
    });
}

function normalizeConfidence(confidence: unknown, unavailable: boolean, sourceCount: number): ConfidenceLevel {
  if (unavailable || sourceCount === 0) return "Low";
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
