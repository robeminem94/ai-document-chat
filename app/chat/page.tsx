import { ChatInterface } from "@/components/ChatInterface";
import { PageHeader } from "@/components/PageHeader";

export default function ChatPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Document chat"
        title="Ask questions with source-grounded answers"
        description="Questions are embedded, matched against the processed chunks, and answered only from the retrieved document context."
      />
      <div className="mt-8">
        <ChatInterface />
      </div>
    </section>
  );
}
