import { KnowledgeNoteCard } from "@/components/knowledge/knowledge-note-card";
import { Card } from "@/components/ui/card";
import { getKnowledgeNotes } from "@/services/feeds/feeds-service";

const notes = getKnowledgeNotes();

export default function KnowledgePage() {
  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Knowledge hub</p>
        <h1 className="mt-2 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)]">Saved notes and reusable founder context</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
          A clean place for insights today, with future-ready placeholders for uploaded documents and summarized internal knowledge.
        </p>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_360px]">
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <KnowledgeNoteCard key={note.id} note={note} />
          ))}
        </div>
        <Card className="p-5">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Future slots</p>
          <h2 className="mt-2 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">Document uploads and summaries</h2>
          <div className="mt-5 space-y-3 text-sm leading-6 text-[var(--text-soft)]">
            <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4">Upload pipeline placeholder</div>
            <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4">Auto-summary placeholder</div>
            <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4">Knowledge graph placeholder</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
