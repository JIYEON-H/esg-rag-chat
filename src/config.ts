import dotenv from 'dotenv';
dotenv.config();

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set in .env file');
}

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  embeddingModel: 'text-embedding-3-small',  // OpenAI embedding model
  chatModel: 'gpt-4o',                        // OpenAI chat model for answer generation
  chunkSize: 500,        // Max characters per chunk
  chunkOverlap: 50,      // Characters shared between adjacent chunks
  topK: 5,               // Number of most relevant chunks to retrieve per query
  vectorStorePath: './vector-store',
  pdfDir: './pdfs',
};