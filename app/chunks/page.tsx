import { ChunkList } from "@/components/ChunkList";
import { PageHeader } from "@/components/PageHeader";

export default function ChunksPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Source viewer"
        title="Inspect document chunks"
        description="Review the exact chunks stored for retrieval. After asking a question, retrieved chunks show their similarity scores."
      />
      <div className="mt-8">
        <ChunkList />
      </div>
    </section>
  );
}
