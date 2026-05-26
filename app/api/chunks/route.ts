import { NextResponse } from "next/server";

import { clearDocumentStore, getProcessedDocument, getPublicChunks } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    document: getProcessedDocument(),
    chunks: getPublicChunks(),
  });
}

export async function DELETE() {
  clearDocumentStore();

  return NextResponse.json({ ok: true });
}
