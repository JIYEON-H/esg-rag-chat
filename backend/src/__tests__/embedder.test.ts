// Mock the OpenAI module so tests don't make real API calls
jest.mock('openai', () => {
    return jest.fn().mockImplementation(() => ({
        embeddings: {
            create: jest.fn().mockResolvedValue({
                data: [
                    { embedding: Array(1536).fill(0.1) },
                    { embedding: Array(1536).fill(0.2) },
                ],
            }),
        },
    }));
});

import { embedTexts, embedQuery } from '../embedder';

describe('embedTexts', () => {
    it('should return one vector per input text', async () => {
        const texts = ['Microsoft ESG report', 'Carbon emissions data'];
        const vectors = await embedTexts(texts);

        expect(vectors.length).toBe(2);
    });

    it('should return vectors of length 1536 (text-embedding-3-small)', async () => {
        const vectors = await embedTexts(['test input']);

        expect(vectors[0].length).toBe(1536);
    });

    it('should return an array of numbers', async () => {
        const vectors = await embedTexts(['test input']);

        vectors[0].forEach(value => {
            expect(typeof value).toBe('number');
        });
    });
});

describe('embedQuery', () => {
    it('should return a single vector for a query string', async () => {
        const vector = await embedQuery('What are Microsoft carbon goals?');

        expect(Array.isArray(vector)).toBe(true);
        expect(vector.length).toBe(1536);
    });
});