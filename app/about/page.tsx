import { PageHeader } from "@/components/PageHeader";

const pipeline = [
  {
    title: "1. Document upload",
    description: "A user uploads a PDF or TXT file through the local Next.js app.",
  },
  {
    title: "2. Text extraction",
    description: "The API route extracts readable text from the uploaded file. Scanned PDFs need OCR before they can work well.",
  },
  {
    title: "3. Chunking",
    description: "The extracted text is split into overlapping chunks so retrieval can focus on the most relevant passages.",
  },
  {
    title: "4. Embeddings",
    description: "Each chunk is converted into a numeric vector using OpenAI embeddings.",
  },
  {
    title: "5. Vector search",
    description: "A question is embedded and compared with chunk embeddings using cosine similarity.",
  },
  {
    title: "6. AI answer generation",
    description: "The top chunks and question are sent to the chat model with strict instructions to answer only from the sources.",
  },
  {
    title: "7. Source display",
    description: "The response includes confidence, support status, source snippets, and follow-up questions.",
  },
];

const limitations = [
  "The app depends on extracted text quality.",
  "Scanned PDFs may not work without OCR.",
  "Version 1 uses local in-memory storage.",
  "Answers are only as good as the retrieved chunks.",
  "Not intended for legal, medical, or financial decisions without human review.",
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="How it works"
        title="A simple, explainable RAG pipeline"
        description="AI Document Chat demonstrates Retrieval-Augmented Generation with local document processing, embeddings, vector search, and source-grounded answers."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {pipeline.map((step) => (
          <article key={step.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">{step.title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-amber-200 bg-amber-50 p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Limitations</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">What version 1 does not solve</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {limitations.map((limitation) => (
            <div key={limitation} className="rounded-2xl border border-amber-200 bg-white/70 p-4 text-sm text-slate-700">
              {limitation}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
