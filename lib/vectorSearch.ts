import type { DocumentChunk, RetrievedChunk } from "./types";

export function cosineSimilarity(vectorA: number[], vectorB: number[]) {
  if (vectorA.length === 0 || vectorB.length === 0 || vectorA.length !== vectorB.length) {
    return 0;
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let index = 0; index < vectorA.length; index += 1) {
    dotProduct += vectorA[index] * vectorB[index];
    magnitudeA += vectorA[index] * vectorA[index];
    magnitudeB += vectorB[index] * vectorB[index];
  }

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

export function retrieveRelevantChunks(
  queryEmbedding: number[],
  chunks: DocumentChunk[],
  topK = 5,
): RetrievedChunk[] {
  return chunks
    .map((chunk) => ({
      ...chunk,
      similarityScore: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, topK);
}
