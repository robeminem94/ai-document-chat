import { NextResponse } from "next/server";
import OpenAI from "openai";

import { isMissingOpenAIKeyError } from "./openai";

/** True when a browser sent this request from another website. */
export function isCrossSiteRequest(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");

  if (fetchSite) return fetchSite !== "same-origin" && fetchSite !== "none";

  // Browsers leave out Sec-Fetch-Site on plain HTTP addresses other than localhost.
  const origin = request.headers.get("origin");

  if (!origin) return false;

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  return !URL.canParse(origin) || new URL(origin).host !== host;
}

/** Reads the body without ever holding more than maxBytes. Returns null when the body is larger. */
export async function readBodyWithLimit(request: Request, maxBytes: number) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  if (!request.body) return new Uint8Array();

  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) break;

    size += value.byteLength;

    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }

    parts.push(value);
  }

  return new Uint8Array(Buffer.concat(parts));
}

export function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: message }, { status, headers });
}

export function handleRouteError(error: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, error);

  if (isMissingOpenAIKeyError(error)) {
    return errorResponse(error.message, 500);
  }

  if (error instanceof OpenAI.APIError && error.status === 429) {
    return errorResponse("The AI service is busy or its quota is used up. Try again later.", 429);
  }

  return errorResponse(fallbackMessage, 500);
}
