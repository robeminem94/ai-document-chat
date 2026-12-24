import { FileUpload } from "@/components/FileUpload";
import { PageHeader } from "@/components/PageHeader";

export default function UploadPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Document upload"
        title="Upload and process a document"
        description="Upload a PDF or TXT file, extract text, split it into chunks, and generate OpenAI embeddings for local vector search."
      />
      <div className="mt-8">
        <FileUpload />
      </div>
    </section>
  );
}
