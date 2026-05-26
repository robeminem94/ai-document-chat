import { NextResponse } from "next/server";

import { chunkText } from "@/lib/chunkText";
import { extractTextFromDocument, validateDocumentFile } from "@/lib/documentParser";
import { generateEmbeddings } from "@/lib/embeddings";
import { isMissingOpenAIKeyError } from "@/lib/openai";
import { getPublicChunks, setProcessedDocument } from "@/lib/storage";
import type { DocumentChunk, ProcessedDocument } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Upload a PDF or TXT file." }, { status: 400 });
    }

    const validationError = validateDocumentFile(file);

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const parsedDocument = await extractTextFromDocument(file);
    const text = parsedDocument.text.trim();

    if (!text) {
      return NextResponse.json(
        { error: "No text could be extracted. Scanned PDFs may need OCR before upload." },
        { status: 400 },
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

    setProcessedDocument(document, chunks);

    return NextResponse.json({
      document,
      textPreview: text.slice(0, 1400),
      chunks: getPublicChunks(),
    });
  } catch (error) {
    return handleRouteError(error, "Failed to process document.");
  }
}

function getFallbackType(fileName: string) {
  return fileName.toLowerCase().endsWith(".pdf") ? "application/pdf" : "text/plain";
}

function handleRouteError(error: unknown, fallbackMessage: string) {
  if (isMissingOpenAIKeyError(error)) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  return NextResponse.json({ error: message }, { status: 500 });
}
