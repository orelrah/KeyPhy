import type { NavigationItem, PriorityItem } from "@/types/app";

export const storageKeys = {
  fdaKernel: "keyphy.fda.kernel",
  tasks: "keyphy.tasks",
  priorities: "keyphy.priorities",
  settings: "keyphy.settings",
  chat: "keyphy.chat",
  transcripts: "keyphy.transcripts",
  introSeen: "keyphy.intro-seen",
  savedBriefing: "keyphy.saved-briefing",
  platformRuns: "keyphy.platform.runs",
  platformSources: "keyphy.platform.sources",
  platformFindings: "keyphy.platform.findings",
  platformMemory: "keyphy.platform.memory",
};

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", href: "/", icon: "LayoutGrid" },
  { label: "Briefing", href: "/briefing", icon: "AudioLines" },
  { label: "Agents", href: "/agents", icon: "Bot" },
  { label: "Research Intelligence", href: "/research", icon: "FlaskConical" },
  { label: "Opportunities", href: "/opportunities", icon: "Sparkles" },
  { label: "Knowledge Hub", href: "/knowledge", icon: "LibraryBig" },
  { label: "Tasks", href: "/tasks", icon: "ListTodo" },
  { label: "Settings", href: "/settings", icon: "Settings2" },
];

export const defaultPriorities: PriorityItem[] = [
  {
    id: "priority-1",
    title: "Finalize FDA positioning note for the AI/ML trial design memo.",
    owner: "Orel",
    dueLabel: "11:00 AM",
  },
  {
    id: "priority-2",
    title: "Review new AlphaFold structure variance signal on target kinase set.",
    owner: "Research",
    dueLabel: "1:30 PM",
  },
  {
    id: "priority-3",
    title: "Decide whether to pursue the EU Horizon translational grant window.",
    owner: "Strategy",
    dueLabel: "4:00 PM",
  },
];
