import type { SettingsState } from "@/types/app";

export const defaultSettings: SettingsState = {
  assistant: {
    voiceEnabled: true,
    autoplayVoicePlaceholder: false,
    briefingTone: "executive",
  },
  transcriptionLanguage: "en-US",
  themeMode: "pearl",
  notifications: {
    briefingReady: true,
    priorityAlerts: true,
    opportunityWatch: true,
  },
  topics: [
    { id: "topic-1", label: "AI/ML regulation", active: true },
    { id: "topic-2", label: "Structure prediction", active: true },
    { id: "topic-3", label: "Inflammation biotech", active: true },
    { id: "topic-4", label: "Grant funding", active: false },
  ],
};
