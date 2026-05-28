import fs from 'fs';
import pdfParse from 'pdf-parse';
import { config } from './config';
import path from 'path';

/**
 * Debug script to inspect extracted PDF text.
 * Run with: npx ts-node src/debug.ts
 */
async function main() {
    const pdfDir = config.pdfDir;
    const pdfFiles = fs.readdirSync(pdfDir)
        .filter(f => f.endsWith('.pdf'))
        .map(f => path.join(pdfDir, f));

    for (const filePath of pdfFiles) {
        console.log(`\n📄 File: ${filePath}`);
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);

        console.log(`Total characters extracted: ${pdfData.text.length}`);
        console.log(`Total pages: ${pdfData.numpages}`);
        console.log('\n--- First 1000 characters ---\n');
        console.log(pdfData.text.slice(0, 1000));
    }
}

main().catch(console.error);