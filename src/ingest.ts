import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import { LocalIndex } from 'vectra';
import { config } from './config';
import { splitIntoChunks } from './chunker';
import { embedTexts } from './embedder';

async function ingestPDF(filePath: string): Promise<void> {
    const fileName = path.basename(filePath);
    console.log(`\n📄 Processing: ${fileName}`);

    // Step 1: Extract raw text from PDF
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text;
    console.log(`✅ Extracted ${text.length} characters`);

    // Step 2: Split text into overlapping chunks for better context retrieval
    const chunks = splitIntoChunks(text, fileName);
    console.log(`✅ Split into ${chunks.length} chunks`);

    // Step 3: Initialize local vector store
    const index = new LocalIndex(config.vectorStorePath);
    if (!await index.isIndexCreated()) {
        await index.createIndex();
        console.log(`✅ Vector store created`);
    }

    // Step 4: Embed chunks in batches and save to vector store
    // Batching avoids hitting OpenAI API rate limits
    const batchSize = 20;
    let saved = 0;

    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const texts = batch.map(c => c.text);

        // Call OpenAI Embeddings API to convert text to vectors
        const vectors = await embedTexts(texts);

        // Store each vector alongside its metadata in the local index
        for (let j = 0; j < batch.length; j++) {
            await index.insertItem({
                vector: vectors[j],
                metadata: {
                    text: batch[j].text,
                    source: batch[j].metadata.source,
                    chunkIndex: batch[j].metadata.chunkIndex,
                },
            });
            saved++;
        }

        console.log(`  ⏳ Embedded and saved ${saved}/${chunks.length} chunks...`);
    }

    console.log(`\n🎉 Done! ${saved} chunks saved to vector store.`);
}

async function main() {
    const pdfDir = config.pdfDir;

    // Validate that the PDF directory exists
    if (!fs.existsSync(pdfDir)) {
        console.error(`❌ PDF directory not found: ${pdfDir}`);
        process.exit(1);
    }

    // Find all PDF files in the directory
    const pdfFiles = fs.readdirSync(pdfDir)
        .filter(f => f.endsWith('.pdf'))
        .map(f => path.join(pdfDir, f));

    if (pdfFiles.length === 0) {
        console.error(`❌ No PDF files found in ${pdfDir}`);
        process.exit(1);
    }

    console.log(`Found ${pdfFiles.length} PDF file(s) to process`);

    // Process each PDF sequentially
    for (const filePath of pdfFiles) {
        await ingestPDF(filePath);
    }

    console.log('\n✅ All PDFs processed! Ready to chat.');
}

main().catch(console.error);