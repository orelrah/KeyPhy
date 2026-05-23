import type { AssistantPreferences } from "@/types/assistant";

export type AppRoute =
  | "/"
  | "/briefing"
  | "/agents"
  | "/research"
  | "/opportunities"
  | "/knowledge"
  | "/tasks"
  | "/settings";

export interface NavigationItem {
  label: string;
  href: AppRoute;
  icon: string;
}

export interface PriorityItem {
  id: string;
  title: string;
  owner: string;
  dueLabel: string;
}

export interface TopicPreference {
  id: string;
  label: string;
  active: boolean;
}

export interface SettingsState {
  assistant: AssistantPreferences;
  transcriptionLanguage: string;
  themeMode: "pearl";
  notifications: {
    briefingReady: boolean;
    priorityAlerts: boolean;
    opportunityWatch: boolean;
  };
  topics: TopicPreference[];
}
