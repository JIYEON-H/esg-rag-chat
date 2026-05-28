import dotenv from 'dotenv';
dotenv.config();

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set in .env file');
}

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  embeddingModel: 'text-embedding-3-small',
  chatModel: 'gpt-4o',
  chunkSize: 500,        // Maximum number of characters per chunk
  chunkOverlap: 50,      // Number of characters that overlap between chunks
  topK: 5,               // Number of chunks to retrieve during search
  vectorStorePath: './vector-store',
  pdfDir: './pdfs',
};
