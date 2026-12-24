import type { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "ai-document-chat-session";

export function getSessionId(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE)?.value;
}

export function setSessionCookie(request: NextRequest, response: NextResponse, sessionId: string) {
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol;

  response.cookies.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "strict",
    secure: protocol.startsWith("https"),
    path: "/",
  });
}
