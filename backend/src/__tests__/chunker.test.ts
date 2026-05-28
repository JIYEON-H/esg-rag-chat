import { splitIntoChunks } from '../chunker';

describe('splitIntoChunks', () => {
    it('should return at least one chunk for non-empty text', () => {
        const text = 'This is a simple paragraph about ESG reporting.';
        const chunks = splitIntoChunks(text, 'test.pdf');

        expect(chunks.length).toBeGreaterThan(0);
    });

    it('should set the correct source in metadata', () => {
        const text = 'Microsoft is committed to becoming carbon negative by 2030.';
        const chunks = splitIntoChunks(text, 'microsoft-2024.pdf');

        chunks.forEach(chunk => {
            expect(chunk.metadata.source).toBe('microsoft-2024.pdf');
        });
    });

    it('should assign sequential chunkIndex values', () => {
        const chunks = splitIntoChunks('First paragraph.\n\nSecond paragraph.', 'test.pdf');

        chunks.forEach((chunk, i) => {
            expect(chunk.metadata.chunkIndex).toBe(i);
        });
    });

    it('should split long text into multiple chunks', () => {
        // Generate a long text that exceeds the default chunk size (500 chars)
        const longParagraph = 'word '.repeat(30); // ~150 chars per paragraph
        const longText = Array(10).fill(longParagraph).join('\n\n');

        const chunks = splitIntoChunks(longText, 'test.pdf');

        expect(chunks.length).toBeGreaterThan(1);
    });

    it('should not produce empty chunks', () => {
        const text = 'Paragraph one.\n\n\n\nParagraph two.\n\n';
        const chunks = splitIntoChunks(text, 'test.pdf');

        chunks.forEach(chunk => {
            expect(chunk.text.trim().length).toBeGreaterThan(0);
        });
    });

    it('should return empty array for blank input', () => {
        const chunks = splitIntoChunks('   \n\n   ', 'test.pdf');
        expect(chunks.length).toBe(0);
    });
});