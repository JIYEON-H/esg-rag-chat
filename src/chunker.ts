import { config } from './config';

export interface Chunk {
  text: string;
  metadata: {
    source: string;   // PDF File name
    chunkIndex: number;
  };
}

/**
 * Split long text into chunks with overlap
 */
export function splitIntoChunks(text: string, source: string): Chunk[] {
  const { chunkSize, chunkOverlap } = config;
  const chunks: Chunk[] = [];

  // Split by empty lines and recombine
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  let currentChunk = '';
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length > chunkSize && currentChunk.length > 0) {
      chunks.push({ text: currentChunk.trim(), metadata: { source, chunkIndex } });
      // overlap: previous chunk's end is included in the next chunk's start
      currentChunk = currentChunk.slice(-chunkOverlap) + paragraph;
      chunkIndex++;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push({ text: currentChunk.trim(), metadata: { source, chunkIndex } });
  }

  return chunks;
}
