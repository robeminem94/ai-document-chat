import { NextResponse } from "next/server";

import { generateEmbedding } from "@/lib/embeddings";
import { isMissingOpenAIKeyError } from "@/lib/openai";
import { generateGroundedAnswer } from "@/lib/rag";
import { getStoredChunks, setSimilarityScores } from "@/lib/storage";
import { retrieveRelevantChunks } from "@/lib/vectorSearch";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: unknown };
    const question = typeof body.question === "string" ? body.question.trim() : "";

    if (!question) {
      return NextResponse.json({ error: "Ask a question about the uploaded document." }, { status: 400 });
    }

    const chunks = getStoredChunks();

    if (chunks.length === 0) {
      return NextResponse.json({ error: "Upload and process a document before chatting." }, { status: 400 });
    }

    const questionEmbedding = await generateEmbedding(question);
    const relevantChunks = retrieveRelevantChunks(questionEmbedding, chunks, 5);

    setSimilarityScores(
      Object.fromEntries(relevantChunks.map((chunk) => [chunk.id, chunk.similarityScore])),
    );

    const answer = await generateGroundedAnswer(question, relevantChunks);

    return NextResponse.json(answer);
  } catch (error) {
    return handleRouteError(error, "Failed to answer question.");
  }
}

function handleRouteError(error: unknown, fallbackMessage: string) {
  if (isMissingOpenAIKeyError(error)) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  return NextResponse.json({ error: message }, { status: 500 });
}
