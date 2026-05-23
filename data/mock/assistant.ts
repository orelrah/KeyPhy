import type { ChatMessage } from "@/types/assistant";

export const initialConversation: ChatMessage[] = [
  {
    id: "message-1",
    role: "assistant",
    content: "Good morning, Orel. Three items deserve immediate founder attention: the FDA guidance shift, a stronger structure-prediction signal on the lead target, and a grant window that fits the current platform story.",
    createdAt: new Date("2026-04-18T08:00:00.000Z").toISOString(),
    mode: "text",
  },
  {
    id: "message-2",
    role: "assistant",
    content: "If you want, I can turn that into a tighter decision memo, capture a voice note, or convert it into a task sequence for the day.",
    createdAt: new Date("2026-04-18T08:02:00.000Z").toISOString(),
    mode: "text",
  },
];
