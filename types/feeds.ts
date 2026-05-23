export interface SignalItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  timeLabel: string;
  category: string;
}

export interface AgentCardData {
  id: string;
  name: string;
  purpose: string;
  status: "Online" | "Monitoring" | "Drafting";
  latestInsight: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  tags: string[];
  dateLabel: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  summary: string;
  type: "Grant" | "Partnership" | "Competition" | "Strategic";
  deadline: string;
  value: string;
}

export interface KnowledgeNote {
  id: string;
  title: string;
  excerpt: string;
  tag: string;
  updatedAt: string;
}

export interface BriefingSection {
  id: string;
  label: string;
  body: string;
  sourceTag: string;
}
