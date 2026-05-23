import { Send } from "lucide-react";

import { MicButton, MicCapabilityNotice } from "@/components/conversation/mic-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatTimestamp } from "@/lib/utils";
import type { ChatMessage } from "@/types/assistant";

interface ChatPanelProps {
  currentTranscript: string;
  draft: string;
  error: string | null;
  isListening: boolean;
  messages: ChatMessage[];
  onDraftChange: (value: string) => void;
  onMicToggle: () => void;
  onSend: () => void;
  speechSupported: boolean;
  transcriptCount: number;
}

export function ChatPanel({
  currentTranscript,
  draft,
  error,
  isListening,
  messages,
  onDraftChange,
  onMicToggle,
  onSend,
  speechSupported,
  transcriptCount,
}: ChatPanelProps) {
  const visibleMessages = messages.slice(-4);

  return (
    <Card className="overflow-hidden p-6 lg:p-7">
      <div className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-[var(--text-muted)]">Ask KeyPhy</p>
            <h3 className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">Founder command channel</h3>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-soft)]">
              Keep the assistant as the main interface. Pull a summary when you want it, capture a voice note, or convert a scientific signal into a decision.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full border border-white/70 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
              {transcriptCount} voice note{transcriptCount === 1 ? "" : "s"}
            </div>
            <MicCapabilityNotice supported={speechSupported} />
          </div>
        </div>
        <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
          {visibleMessages.map((message) => (
            <div
              className={message.role === "assistant" ? "flex justify-start" : "flex justify-end"}
              key={message.id}
            >
              <div
                className={message.role === "assistant"
                  ? "max-w-[86%] rounded-[26px] rounded-bl-md border border-white/75 bg-white/82 px-4 py-3 text-sm leading-6 text-[var(--text-soft)]"
                  : "max-w-[82%] rounded-[26px] rounded-br-md bg-[rgba(217,215,221,0.52)] px-4 py-3 text-sm leading-6 text-[var(--text-strong)]"
                }
              >
                <p>{message.content}</p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">{formatTimestamp(message.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
        {currentTranscript ? (
          <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/52 px-4 py-3 text-sm text-[var(--text-soft)]">
            Listening: {currentTranscript}
          </div>
        ) : null}
        {error ? <p className="text-sm text-[var(--text-soft)]">{error}</p> : null}
        <div className="rounded-[30px] border border-white/70 bg-white/72 p-4 lg:p-5">
          <Textarea
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder="Ask for the summary you want, capture a note, or turn research into one decision..."
            value={draft}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <MicButton isListening={isListening} onClick={onMicToggle} />
            <Button className="min-w-[140px]" onClick={onSend}>
              <Send className="mr-2 h-4 w-4" />
              Send to KeyPhy
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
