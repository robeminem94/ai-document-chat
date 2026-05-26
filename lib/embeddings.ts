import { getOpenAIClient } from "./openai";

const DEFAULT_EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_BATCH_SIZE = 64;

export async function generateEmbedding(input: string) {
  const [embedding] = await generateEmbeddings([input]);
  return embedding;
}

export async function generateEmbeddings(inputs: string[]) {
  if (inputs.length === 0) return [];

  const client = getOpenAIClient();
  const model = process.env.OPENAI_EMBEDDING_MODEL ?? DEFAULT_EMBEDDING_MODEL;
  const embeddings: number[][] = [];

  for (let index = 0; index < inputs.length; index += EMBEDDING_BATCH_SIZE) {
    const batch = inputs.slice(index, index + EMBEDDING_BATCH_SIZE).map(cleanEmbeddingInput);
    const response = await client.embeddings.create({
      model,
      input: batch,
    });

    const sortedEmbeddings = [...response.data]
      .sort((a, b) => a.index - b.index)
      .map((item) => item.embedding);

    embeddings.push(...sortedEmbeddings);
  }

  return embeddings;
}

function cleanEmbeddingInput(input: string) {
  return input.replace(/\s+/g, " ").trim();
}
