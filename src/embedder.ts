import OpenAI from 'openai';
import { config } from './config';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

/**
 * Text array to vector (number array) conversion
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: config.embeddingModel,
    input: texts,
  });

  return response.data.map(item => item.embedding);
}

/**
 * Single text to vector (number array) conversion (for question search)
 */
export async function embedQuery(query: string): Promise<number[]> {
  const [vector] = await embedTexts([query]);
  return vector;
}
