import { removeStoredChats } from "./chatStorage";
import type { ChunksResponse } from "./types";

export async function fetchProcessedDocument() {
  const response = await fetch("/api/chunks");

  if (!response.ok) throw new Error("The document could not be loaded.");

  return (await response.json()) as ChunksResponse;
}

export async function resetProcessedDocument() {
  const response = await fetch("/api/chunks", { method: "DELETE" });

  if (!response.ok) throw new Error("The document could not be reset.");

  removeStoredChats();
}
