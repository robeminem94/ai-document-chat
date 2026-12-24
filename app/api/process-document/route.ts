import { NextResponse, type NextRequest } from "next/server";

import { chunkText } from "@/lib/chunkText";
import {
  extractTextFromDocument,
  getFileTooLargeMessage,
  MAX_DOCUMENT_CHARACTERS,
  MAX_FILE_SIZE_BYTES,
  validateDocumentFile,
} from "@/lib/documentParser";
import { generateEmbeddings } from "@/lib/embeddings";
import { errorResponse, handleRouteError, isCrossSiteRequest, readBodyWithLimit } from "@/lib/http";
import { takeFromHourlyBudget } from "@/lib/rateLimit";
import { getSessionId, setSessionCookie } from "@/lib/session";
import { getPublicChunks, saveDocumentSession } from "@/lib/storage";
import type { DocumentChunk, ProcessedDocument } from "@/lib/types";

export const runtime = "nodejs";

// Room for the multipart boundaries and headers around the file itself.
const MAX_BODY_BYTES = MAX_FILE_SIZE_BYTES + 64 * 1024;
const MAX_UPLOADS_PER_HOUR = 30;

export async function POST(request: NextRequest) {
  try {
    if (isCrossSiteRequest(request)) {
      return errorResponse("Cross-site requests are not allowed.", 403);
    }

    const rawBody = await readBodyWithLimit(request, MAX_BODY_BYTES);

    if (!rawBody) {
      return errorResponse(getFileTooLargeMessage(), 413);
    }

    const file = await parseUploadedFile(rawBody, request.headers.get("content-type") ?? "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Upload a PDF or TXT file." }, { status: 400 });
    }

    const validationError = validateDocumentFile(file);

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const retryAfter = takeFromHourlyBudget("upload", MAX_UPLOADS_PER_HOUR);

    if (retryAfter !== null) {
      return errorResponse("Too many uploads in the past hour. Try again later.", 429, {
        "Retry-After": String(retryAfter),
      });
    }

    const text = await readDocumentText(file);

    if (text === null) {
      return errorResponse("The file could not be read. Check that it is a valid PDF or TXT file.", 400);
    }

    if (!text) {
      return NextResponse.json(
        { error: "No text could be extracted. Scanned PDFs may need OCR before upload." },
        { status: 400 },
      );
    }

    if (text.length > MAX_DOCUMENT_CHARACTERS) {
      return errorResponse(
        `The document contains too much text. The local demo limit is ${MAX_DOCUMENT_CHARACTERS.toLocaleString("en-US")} characters.`,
        400,
      );
    }

    const chunkInputs = chunkText(text);

    if (chunkInputs.length === 0) {
      return NextResponse.json({ error: "No searchable chunks could be created from this file." }, { status: 400 });
    }

    // Embeddings convert each chunk into a numeric vector for similarity search.
    const embeddings = await generateEmbeddings(chunkInputs.map((chunk) => chunk.content));

    if (embeddings.length !== chunkInputs.length) {
      throw new Error("Embedding generation returned an unexpected number of vectors.");
    }

    const now = new Date().toISOString();
    const documentId = crypto.randomUUID();
    const document: ProcessedDocument = {
      id: documentId,
      name: file.name,
      size: file.size,
      type: file.type || getFallbackType(file.name),
      totalChunks: chunkInputs.length,
      createdAt: now,
    };
    const chunks: DocumentChunk[] = chunkInputs.map((chunk, index) => ({
      id: `${documentId}-chunk-${chunk.chunkIndex}`,
      documentName: file.name,
      pageNumber: chunk.pageNumber,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      embedding: embeddings[index],
      createdAt: now,
    }));

    const { sessionId, session } = saveDocumentSession(getSessionId(request), document, chunks);
    const response = NextResponse.json({
      document,
      textPreview: text.slice(0, 1400),
      chunks: getPublicChunks(session),
    });

    setSessionCookie(request, response, sessionId);

    return response;
  } catch (error) {
    return handleRouteError(error, "Failed to process document.");
  }
}

async function parseUploadedFile(body: Uint8Array<ArrayBuffer>, contentType: string) {
  try {
    const formData = await new Response(body, { headers: { "Content-Type": contentType } }).formData();
    return formData.get("file");
  } catch {
    return null;
  }
}

async function readDocumentText(file: File) {
  try {
    const parsedDocument = await extractTextFromDocument(file);
    return parsedDocument.text.trim();
  } catch (error) {
    console.error("Failed to read document.", error);
    return null;
  }
}

function getFallbackType(fileName: string) {
  return fileName.toLowerCase().endsWith(".pdf") ? "application/pdf" : "text/plain";
}
