# AI Document Chat

AI Document Chat is a clean portfolio-ready Retrieval-Augmented Generation app. Users can upload a PDF or text document, ask questions about it, and receive AI answers grounded in retrieved source snippets.

The project demonstrates document parsing, chunking, embeddings, local vector search, structured AI outputs, and a modern full-stack chat interface built with Next.js and TypeScript.

## Screenshots

Add screenshots here after running the app locally:

- Landing page
- Document upload flow
- Chat answer with source snippets
- Chunk/source viewer

## Features

- Upload PDF or TXT files
- Validate file type and size with a 10MB local demo limit
- Extract readable text from uploaded documents
- Split text into overlapping chunks for retrieval
- Generate OpenAI embeddings for document chunks
- Store chunks and embeddings in a lightweight in-memory store
- Ask questions about the uploaded document
- Retrieve relevant chunks with cosine similarity
- Generate source-grounded AI answers
- Return structured JSON with confidence, support status, sources, and follow-up questions
- Show source snippets for every supported answer
- Inspect all processed chunks in a source viewer
- Search chunks by text
- Clear/reset documents and chat history
- Responsive SaaS-style UI built with Tailwind CSS

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- OpenAI API
- OpenAI embeddings
- Local file processing
- `pdf-parse` for PDF text extraction
- Lightweight in-memory vector store
- Cosine similarity search in TypeScript

## How RAG Works In This Project

1. A user uploads a PDF or TXT file.
2. The server extracts text from the document.
3. The extracted text is split into overlapping chunks.
4. Each chunk is converted into an embedding vector using OpenAI embeddings.
5. When the user asks a question, the app embeds the question.
6. The question embedding is compared with chunk embeddings using cosine similarity.
7. The most relevant chunks are sent to the AI model with strict grounding instructions.
8. The AI returns structured JSON containing an answer, confidence level, support status, source snippets, and follow-up questions.
9. The UI displays the answer with the exact source snippets used.

## How To Run Locally

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Add your OpenAI API key to `.env.local`:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

Start the development server:

```bash
npm run dev
```

Open the app:

```text
http://localhost:3000
```

The development and production servers listen on `127.0.0.1` only. To reach the app from another device on a trusted network, pass another host, for example `npm run start -- -H 0.0.0.0`.

Run validation checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Environment Variables

Required:

```env
OPENAI_API_KEY=
```

Optional:

```env
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

The OpenAI API key is only used in server-side API routes and is never exposed to frontend code.

## Example Use Case

Upload a contract, policy, report, manual, or lecture note and ask questions such as:

- Summarize this document in simple language.
- What are the most important points?
- Are there any risks or warnings?
- What actions should I take based on this document?

## Why This Project Matters

Many AI chatbots can answer confidently without showing where the answer came from. This project demonstrates Retrieval-Augmented Generation, where answers are grounded in uploaded documents and supported by source snippets.

## What I Learned

- Document parsing
- Chunking strategies
- Embeddings
- Cosine similarity
- Retrieval-Augmented Generation
- Source-grounded AI responses
- Structured JSON outputs
- Building AI features safely

## Limitations

- Version 1 uses local or in-memory storage
- Scanned PDFs may not work without OCR
- Large files may need better storage and background processing
- This is a portfolio demo, not production document management software
- AI answers should be reviewed for important decisions
- The app depends on extracted text quality
- Answers are only as good as the retrieved chunks

## Future Improvements

- Persistent vector database
- Supabase or PostgreSQL with pgvector
- OCR for scanned PDFs
- Multi-document chat
- User authentication
- File history
- PDF page highlighting
- Export chat to PDF
- Team knowledge base
- Admin dashboard
- Better evaluation of answer accuracy
- Support for DOCX and Markdown files

## Security Notes

Version 1 is designed as a local portfolio demo. Production usage should include authentication, secure file storage, rate limiting, privacy controls, audit logging, abuse protection, and a persistent vector database.

Version 1 does include some basic protection:

- Every browser session has its own document, kept under a random ID in an HttpOnly cookie and removed after two hours without use
- Uploads are limited to 10MB, 2,000,000 characters of text, and 30 files per hour for the whole server
- Questions are limited to 2,000 characters and 200 per hour for the whole server
- Requests from other websites are refused, and OpenAI errors are only written to the server log

These limits are held in the memory of one server process. Also set a spend limit on the OpenAI project itself.

Do not upload sensitive private documents to hosted deployments unless appropriate security and privacy controls are implemented.

## GitHub Repository Description

AI Document Chat: a Next.js RAG app for uploading documents, asking source-grounded questions, and inspecting retrieved document chunks.

## CV Bullet

Built a full-stack Retrieval-Augmented Generation app with Next.js, TypeScript, OpenAI embeddings, local vector search, document parsing, and source-grounded AI chat responses.
