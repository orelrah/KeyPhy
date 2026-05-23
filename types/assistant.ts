export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  mode: "text" | "voice";
}

export interface TranscriptEntry {
  id: string;
  text: string;
  source: "voice" | "mock";
  createdAt: string;
}

export interface AssistantPreferences {
  voiceEnabled: boolean;
  autoplayVoicePlaceholder: boolean;
  briefingTone: "executive" | "strategic" | "scientific";
}
