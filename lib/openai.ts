import OpenAI from "openai";

export class MissingOpenAIKeyError extends Error {
  constructor() {
    super("Missing OPENAI_API_KEY. Add it to .env.local and restart the development server.");
    this.name = "MissingOpenAIKeyError";
  }
}

export function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new MissingOpenAIKeyError();
  }

  return new OpenAI({ apiKey });
}

export function isMissingOpenAIKeyError(error: unknown) {
  return error instanceof MissingOpenAIKeyError;
}
