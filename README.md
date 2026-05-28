# 🌱 ESG Report Chat

An AI-powered Q&A application that lets you chat with ESG (Environmental, Social, and Governance) sustainability reports using a RAG (Retrieval-Augmented Generation) pipeline.

Built with OpenAI Embeddings, GPT-4o, and a local vector store — ask questions about Microsoft's 2024 Environmental Sustainability Report and get accurate, context-grounded answers.

![ESG Report Chat UI](./docs/screenshot.png)

---

## How It Works

```
PDF Report → Text Extraction → Chunking → Embeddings → Vector Store
                                                              ↓
User Question → Embed Query → Similarity Search → GPT-4o → Answer
```

1. **Ingest**: Extracts text from the ESG PDF, splits it into overlapping chunks, converts each chunk into a vector using OpenAI Embeddings, and stores them in a local vector index.
2. **Chat**: Embeds the user's question, searches for the most relevant chunks, and sends them as context to GPT-4o to generate a grounded answer.

---

## Tech Stack

**Backend**
- Node.js + TypeScript
- Express.js — REST API server
- OpenAI API — Embeddings (`text-embedding-3-small`) + Chat (`gpt-4o`)
- Vectra — Local vector store
- pdf-parse — PDF text extraction
- Jest — Unit testing

**Frontend**
- Next.js 15 (App Router)
- TypeScript + Tailwind CSS
- Playwright — E2E testing (Chromium, Firefox, WebKit)

---

## Project Structure

```
esg-rag-chat/
├── backend/
│   ├── src/
│   │   ├── config.ts       # API keys and model configuration
│   │   ├── chunker.ts      # Text splitting with overlap
│   │   ├── embedder.ts     # OpenAI Embeddings API wrapper
│   │   ├── ingest.ts       # PDF ingestion pipeline
│   │   ├── chat.ts         # CLI chat interface
│   │   └── server.ts       # Express API server
│   ├── pdfs/               # Place ESG PDF reports here
│   └── vector-store/       # Auto-generated vector index
└── frontend/
    ├── app/
    │   └── page.tsx        # Chat UI
    └── tests/
        └── ui.spec.ts      # Playwright E2E tests
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- OpenAI API key ([platform.openai.com](https://platform.openai.com))

### 1. Clone the repository

```bash
git clone https://github.com/your-username/esg-rag-chat.git
cd esg-rag-chat
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
# Add your OpenAI API key to .env
```

### 3. Add an ESG report PDF

Download the Microsoft 2024 Environmental Sustainability Report:
```
https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/msc/documents/presentations/CSR/Microsoft-2024-Environmental-Sustainability-Report.pdf
```

Place it in `backend/pdfs/microsoft-2024.pdf`.

### 4. Ingest the PDF

```bash
npm run ingest
```

This extracts text, creates embeddings, and saves them to the local vector store. Takes 2–5 minutes depending on PDF size.

### 5. Start the backend server

```bash
npm run server
# Running on http://localhost:3001
```

### 6. Start the frontend

```bash
cd ../frontend
npm install
npm run dev
# Running on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) and start asking questions!

---

## Example Questions

- *What are Microsoft's carbon emission goals for 2030?*
- *How does Microsoft handle waste reduction?*
- *What progress has Microsoft made on renewable energy?*
- *What is Microsoft's water usage goal?*

---

## Running Tests

**Backend unit tests (Jest)**
```bash
cd backend
npm test
```

**Frontend E2E tests (Playwright)**
```bash
cd frontend
npx playwright test

# Run with visible browser
npx playwright test --headed --project=chromium

# View HTML report
npx playwright show-report
```

---

## Key Engineering Decisions

**Why RAG instead of fine-tuning?**
RAG allows the model to answer questions grounded in specific documents without expensive model training. It also makes it easy to swap in new ESG reports.

**Why local vector store (Vectra)?**
Keeps the project self-contained with no external database dependency. Easy to swap for Pinecone or pgvector in production.

**Why mock the API in E2E tests?**
Decouples UI tests from backend availability and OpenAI API costs. The mock validates UI behavior independently of the RAG pipeline.