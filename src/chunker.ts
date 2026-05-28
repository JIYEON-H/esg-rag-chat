import { config } from './config';

export interface Chunk {
  text: string;
  metadata: {
    source: string;   // PDF filename
    chunkIndex: number;
  };
}

/**
 * Splits a long text into overlapping chunks for better context retrieval.
 * Overlap ensures that sentences at chunk boundaries are not lost.
 */
export function splitIntoChunks(text: string, source: string): Chunk[] {
  const { chunkSize, chunkOverlap } = config;
  const chunks: Chunk[] = [];

  // Split by blank lines to preserve paragraph boundaries
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  let currentChunk = '';
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length > chunkSize && currentChunk.length > 0) {
      // Save current chunk and start a new one with overlap from the previous chunk
      chunks.push({ text: currentChunk.trim(), metadata: { source, chunkIndex } });
      currentChunk = currentChunk.slice(-chunkOverlap) + paragraph;
      chunkIndex++;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }
  }

  // Save the last remaining chunk
  if (currentChunk.trim().length > 0) {
    chunks.push({ text: currentChunk.trim(), metadata: { source, chunkIndex } });
  }

  return chunks;
}