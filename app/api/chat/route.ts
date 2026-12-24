import { NextResponse, type NextRequest } from "next/server";

import { generateEmbedding } from "@/lib/embeddings";
import { errorResponse, handleRouteError, isCrossSiteRequest, readBodyWithLimit } from "@/lib/http";
import { generateGroundedAnswer } from "@/lib/rag";
import { takeFromHourlyBudget } from "@/lib/rateLimit";
import { getSessionId } from "@/lib/session";
import { getDocumentSession } from "@/lib/storage";
import { MAX_QUESTION_LENGTH, type ChatResponse } from "@/lib/types";
import { retrieveRelevantChunks } from "@/lib/vectorSearch";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 64 * 1024;
const MAX_QUESTIONS_PER_HOUR = 200;

export async function POST(request: NextRequest) {
  try {
    if (isCrossSiteRequest(request)) {
      return errorResponse("Cross-site requests are not allowed.", 403);
    }

    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return errorResponse("Send the question as JSON.", 415);
    }

    const rawBody = await readBodyWithLimit(request, MAX_BODY_BYTES);

    if (!rawBody) {
      return errorResponse("The request is too large.", 413);
    }

    const body = parseJson(new TextDecoder().decode(rawBody)) as { question?: unknown; documentId?: unknown } | null;
    const question = typeof body?.question === "string" ? body.question.trim() : "";

    if (!question) {
      return errorResponse("Ask a question about the uploaded document.", 400);
    }

    if (question.length > MAX_QUESTION_LENGTH) {
      return errorResponse(`Keep the question under ${MAX_QUESTION_LENGTH} characters.`, 400);
    }

    const session = getDocumentSession(getSessionId(request));

    if (!session) {
      return errorResponse("Upload and process a document before chatting.", 409);
    }

    if (body?.documentId !== session.document.id) {
      return errorResponse("The document has changed. Reload it before asking a question.", 409);
    }

    const retryAfter = takeFromHourlyBudget("chat", MAX_QUESTIONS_PER_HOUR);

    if (retryAfter !== null) {
      return errorResponse("Too many questions in the past hour. Try again later.", 429, {
        "Retry-After": String(retryAfter),
      });
    }

    const questionEmbedding = await generateEmbedding(question);
    const relevantChunks = retrieveRelevantChunks(questionEmbedding, session.chunks, 5);

    session.lastSimilarityScores = Object.fromEntries(
      relevantChunks.map((chunk) => [chunk.id, chunk.similarityScore]),
    );

    const answer = await generateGroundedAnswer(question, relevantChunks, session.chunks.length);

    return NextResponse.json<ChatResponse>({
      ...answer,
      chunksUsed: relevantChunks.length,
      totalChunks: session.chunks.length,
    });
  } catch (error) {
    return handleRouteError(error, "Failed to answer question.");
  }
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
