import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import { LocalIndex } from 'vectra';
import { config } from './config';
import { embedQuery } from './embedder';

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: config.openaiApiKey });

/**
 * Searches the vector store for the most relevant chunks to the given query.
 */
async function retrieveRelevantChunks(query: string): Promise<string[]> {
    const index = new LocalIndex(config.vectorStorePath);

    if (!await index.isIndexCreated()) {
        throw new Error('Vector store not found. Please run "npm run ingest" first.');
    }

    const queryVector = await embedQuery(query);
    const results = await index.queryItems(queryVector, config.topK);

    return results.map(r => {
        const metadata = r.item.metadata as { text: string; source: string };
        return `[Source: ${metadata.source}]\n${metadata.text}`;
    });
}

/**
 * Sends the user query along with retrieved context chunks to GPT-4o.
 */
async function generateAnswer(query: string, contextChunks: string[]): Promise<string> {
    const context = contextChunks.join('\n\n---\n\n');

    const response = await openai.chat.completions.create({
        model: config.chatModel,
        messages: [
            {
                role: 'system',
                content: `You are an ESG analyst assistant. Answer questions based strictly on the provided context from ESG reports.
If the answer is not found in the context, say "I couldn't find that information in the report."
Always be concise and cite relevant details from the context.`,
            },
            {
                role: 'user',
                content: `Context:\n${context}\n\nQuestion: ${query}`,
            },
        ],
    });

    return response.choices[0].message.content ?? 'No response generated.';
}

// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

// Chat endpoint — receives a question and returns an answer
app.post('/api/chat', async (req, res) => {
    const { question } = req.body;

    if (!question || typeof question !== 'string') {
        res.status(400).json({ error: 'Question is required' });
        return;
    }

    try {
        const chunks = await retrieveRelevantChunks(question);
        const answer = await generateAnswer(question, chunks);
        res.json({ answer });
    } catch (err) {
        console.error('Error processing question:', err);
        res.status(500).json({ error: 'Failed to process question' });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});