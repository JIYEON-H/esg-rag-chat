import readline from 'readline';
import OpenAI from 'openai';
import { LocalIndex } from 'vectra';
import { config } from './config';
import { embedQuery } from './embedder';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

/**
 * Searches the vector store for the most relevant chunks to the given query.
 * Returns the top K chunks ranked by cosine similarity.
 */
async function retrieveRelevantChunks(query: string): Promise<string[]> {
    const index = new LocalIndex(config.vectorStorePath);

    if (!await index.isIndexCreated()) {
        throw new Error('Vector store not found. Please run "npm run ingest" first.');
    }

    // Convert the query into a vector and find the closest matches
    const queryVector = await embedQuery(query);
    const results = await index.queryItems(queryVector, config.topK);

    return results.map(r => {
        const metadata = r.item.metadata as { text: string; source: string };
        return `[Source: ${metadata.source}]\n${metadata.text}`;
    });
}

/**
 * Sends the user query along with retrieved context chunks to GPT-4o.
 * The model is instructed to answer only based on the provided context.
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

/**
 * Main chat loop — reads user input from the terminal and prints answers.
 * Type "exit" to quit.
 */
async function main() {
    console.log('🌱 ESG Report Chat');
    console.log('Ask anything about the Microsoft ESG report. Type "exit" to quit.\n');

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    const askQuestion = () => {
        rl.question('You: ', async (query) => {
            if (query.toLowerCase() === 'exit') {
                console.log('Goodbye!');
                rl.close();
                return;
            }

            if (!query.trim()) {
                askQuestion();
                return;
            }

            try {
                console.log('\n🔍 Searching relevant sections...');
                const chunks = await retrieveRelevantChunks(query);

                console.log('💬 Generating answer...\n');
                const answer = await generateAnswer(query, chunks);

                console.log(`Assistant: ${answer}\n`);
            } catch (err) {
                console.error('Error:', err);
            }

            askQuestion();
        });
    };

    askQuestion();
}

main().catch(console.error);