import { NextResponse, type NextRequest } from "next/server";

import { errorResponse, isCrossSiteRequest } from "@/lib/http";
import { getSessionId } from "@/lib/session";
import { deleteDocumentSession, getDocumentSession, getPublicChunks } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const session = getDocumentSession(getSessionId(request));

  return NextResponse.json(
    {
      document: session?.document ?? null,
      chunks: session ? getPublicChunks(session) : [],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(request: NextRequest) {
  if (isCrossSiteRequest(request)) {
    return errorResponse("Cross-site requests are not allowed.", 403);
  }

  deleteDocumentSession(getSessionId(request));

  return NextResponse.json({ ok: true });
}
