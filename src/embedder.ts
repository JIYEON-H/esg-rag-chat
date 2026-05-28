import OpenAI from 'openai';
import { config } from './config';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

/**
 * Converts an array of text strings into embedding vectors using OpenAI API.
 * Used during ingestion to store chunks as vectors in the local index.
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: config.embeddingModel,
    input: texts,
  });

  return response.data.map(item => item.embedding);
}

/**
 * Converts a single query string into an embedding vector.
 * Used at query time to find similar chunks in the vector store.
 */
export async function embedQuery(query: string): Promise<number[]> {
  const [vector] = await embedTexts([query]);
  return vector;
}