import { initialConversation } from "@/data/mock/assistant";
import type { ChatMessage } from "@/types/assistant";

export function getInitialConversation() {
  return initialConversation;
}

export function createUserMessage(content: string, mode: "text" | "voice"): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role: "user",
    content,
    createdAt: new Date().toISOString(),
    mode,
  };
}

export function createAssistantReply(input: string): ChatMessage {
  let content = "I captured that. I can turn it into a decision memo, a task set, or a tighter research question for the day.";

  if (/grant|fund|horizon/i.test(input)) {
    content = "Grant-related signal noted. The immediate founder move is to assess fit against current platform maturity before spending time on application mechanics.";
  }

  if (/task|priority|today/i.test(input)) {
    content = "I can convert that into founder priorities now. The highest-leverage framing is to separate scientific decisions from execution tasks so the day stays clean.";
  }

  if (/paper|research|target|structure/i.test(input)) {
    content = "Research note logged. The relevant follow-up is whether the signal changes confidence, timing, or capital allocation rather than just sounding interesting.";
  }

  return {
    id: crypto.randomUUID(),
    role: "assistant",
    content,
    createdAt: new Date().toISOString(),
    mode: "text",
  };
}
