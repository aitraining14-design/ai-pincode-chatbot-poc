require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
const { Pinecone } = require('@pinecone-database/pinecone');
const { OpenAI } = require('openai');
const md5 = require('md5');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const PDF_FILES = [
  'C:\\Users\\ws-user\\Desktop\\shanu-data\\CCS-CCA-Rules-FINAL.pdf',
  'C:\\Users\\ws-user\\Desktop\\shanu-data\\Revised_AIS_Rule_Vol_I_Rule_03.pdf',
  'C:\\Users\\ws-user\\Desktop\\shanu-data\\Travelling-Allowances-Part-II-FRSR.pdf',
];

const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;

function chunkText(text, chunkSize, overlap) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    start += chunkSize - overlap;
  }
  return chunks;
}

async function getEmbedding(text) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-ada-002',
    input: text.replace(/\n/g, ' '),
  });
  return response.data[0].embedding;
}

async function main() {
  const indexName = process.env.PINECONE_INDEX;
  const region = process.env.PINECONE_REGION || 'us-west-2';
  const cloud = process.env.PINECONE_CLOUD || 'aws';

  // Ensure index exists
  const { indexes } = await pinecone.listIndexes();
  const exists = indexes && indexes.some(i => i.name === indexName);
  if (!exists) {
    console.log(`Creating index "${indexName}"...`);
    await pinecone.createIndex({
      name: indexName,
      dimension: 1536,
      waitUntilReady: true,
      spec: { serverless: { region, cloud } },
    });
  }

  const index = pinecone.Index(indexName);

  for (const filePath of PDF_FILES) {
    const fileName = path.basename(filePath);
    console.log(`\nProcessing: ${fileName}`);

    const buffer = fs.readFileSync(filePath);
    const data = new Uint8Array(buffer);
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    let text = '';
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str).join(' ') + ' ';
    }
    const cleaned = text.replace(/\s+/g, ' ').trim();

    const chunks = chunkText(cleaned, CHUNK_SIZE, CHUNK_OVERLAP);
    console.log(`  ${chunks.length} chunks`);

    const vectors = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      if (!chunk.trim()) continue;
      const embedding = await getEmbedding(chunk);
      const hash = md5(chunk);
      vectors.push({
        id: hash,
        values: embedding,
        metadata: {
          chunk,
          text: chunk,
          url: fileName,
          hash,
        },
      });
      if ((i + 1) % 10 === 0) console.log(`  Embedded ${i + 1}/${chunks.length}`);
    }

    // Upsert in batches of 100
    for (let i = 0; i < vectors.length; i += 100) {
      await index.namespace('').upsert(vectors.slice(i, i + 100));
    }
    console.log(`  Done — ${vectors.length} vectors upserted`);
  }

  console.log('\nAll PDFs ingested successfully!');
}

main().catch(console.error);
