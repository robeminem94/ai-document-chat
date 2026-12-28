import Link from "next/link";

const workflow = [
  {
    title: "Upload a document",
    description: "Add a PDF or text file directly from your machine. The app server extracts the text and uses OpenAI for embeddings and answers.",
  },
  {
    title: "Split into chunks",
    description: "The document is parsed, cleaned, and split into overlapping searchable chunks.",
  },
  {
    title: "Ask grounded questions",
    description: "The app retrieves relevant chunks and asks the AI to answer only from those sources.",
  },
];

const useCases = [
  "Ask questions about contracts",
  "Summarize reports",
  "Search manuals",
  "Study lecture notes",
  "Extract information from PDFs",
  "Build internal knowledge tools",
];

const capabilities = [
  "Document parsing",
  "Chunking with overlap",
  "OpenAI embeddings",
  "Cosine similarity search",
  "Structured JSON answers",
  "Source snippets",
];

export default function LandingPage() {
  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
        <div className="flex flex-col justify-center">
          <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-4 py-2 text-sm font-medium text-indigo-700 shadow-sm">
            Retrieval-Augmented Generation portfolio project
          </div>
          <h1 className="max-w-4xl text-balance text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
            AI Document Chat
          </h1>
          <p className="mt-6 max-w-2xl text-balance text-lg leading-8 text-slate-600 sm:text-xl">
            Upload documents and ask questions with source-grounded AI answers.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/upload"
              className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              Upload a Document
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-400"
            >
              See how RAG works
            </Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {capabilities.slice(0, 3).map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                <p className="text-sm font-semibold text-slate-900">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-soft">
          <div className="rounded-[1.5rem] bg-slate-950 p-5 text-white">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-indigo-200">Grounded answer</p>
                <p className="mt-1 font-semibold">Contract-risk-summary.pdf</p>
              </div>
              <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                High confidence
              </span>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-slate-200">What are the renewal terms?</p>
              </div>
              <div className="rounded-2xl bg-white p-5 text-slate-950 shadow-sm">
                <p className="text-sm leading-6">
                  The agreement renews annually unless either party gives written notice 30 days before the renewal date.
                </p>
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Source snippet</p>
                  <p className="mt-2 text-sm text-slate-700">
                    “This agreement renews for successive one-year terms unless either party gives notice...”
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid gap-3 p-5 sm:grid-cols-3">
            {capabilities.slice(3).map((item) => (
              <div key={item} className="rounded-2xl bg-slate-50 p-4 text-sm font-medium text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              A practical RAG pipeline in one focused app.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {workflow.map((step, index) => (
              <div key={step.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">
                  {index + 1}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-950">{step.title}</h3>
                <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Why it matters</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Answers need evidence.</h2>
          <p className="mt-5 leading-8 text-slate-600">
            Many AI tools give confident answers without showing where the answer came from. This app demonstrates a safer and
            more useful approach by grounding answers in uploaded documents.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-200">Use cases</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {useCases.map((useCase) => (
              <div key={useCase} className="rounded-2xl border border-white/10 bg-white/10 p-4 text-sm text-slate-100">
                {useCase}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
