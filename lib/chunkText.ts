type ChunkTextOptions = {
  maxChunkLength?: number;
  overlapLength?: number;
  minChunkLength?: number;
};

export type TextChunkInput = {
  chunkIndex: number;
  content: string;
  pageNumber: number | null;
};

const DEFAULT_MAX_CHUNK_LENGTH = 3200;
const DEFAULT_OVERLAP_LENGTH = 450;
const DEFAULT_MIN_CHUNK_LENGTH = 900;

export function chunkText(text: string, options: ChunkTextOptions = {}): TextChunkInput[] {
  const maxChunkLength = options.maxChunkLength ?? DEFAULT_MAX_CHUNK_LENGTH;
  const overlapLength = options.overlapLength ?? DEFAULT_OVERLAP_LENGTH;
  const minChunkLength = options.minChunkLength ?? DEFAULT_MIN_CHUNK_LENGTH;
  const normalizedText = normalizeText(text);

  if (!normalizedText) return [];

  const chunks: TextChunkInput[] = [];
  let start = 0;

  while (start < normalizedText.length) {
    let end = Math.min(start + maxChunkLength, normalizedText.length);

    if (end < normalizedText.length) {
      end = findCleanBoundary(normalizedText, start, end, minChunkLength);
    }

    const content = normalizedText.slice(start, end).trim();

    if (content) {
      chunks.push({
        chunkIndex: chunks.length,
        content,
        pageNumber: null,
      });
    }

    if (end >= normalizedText.length) break;

    const nextStart = Math.max(0, end - overlapLength);
    start = nextStart <= start ? end : nextStart;
  }

  return chunks;
}

function normalizeText(text: string) {
  return text
    .replace(/\r/g, "")
    .replace(/[\t ]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function findCleanBoundary(text: string, start: number, proposedEnd: number, minChunkLength: number) {
  const searchWindow = text.slice(start, proposedEnd);
  const boundaryMarkers = ["\n\n", ". ", "? ", "! ", "\n"];
  let bestBoundary = -1;

  for (const marker of boundaryMarkers) {
    const index = searchWindow.lastIndexOf(marker);

    if (index > bestBoundary) {
      bestBoundary = index + marker.length;
    }
  }

  if (bestBoundary > minChunkLength) {
    return start + bestBoundary;
  }

  return proposedEnd;
}
