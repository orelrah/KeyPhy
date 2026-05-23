import type { AgentCardData } from "@/types/feeds";

export const mockAgents: AgentCardData[] = [
  {
    id: "agent-1",
    name: "Regulatory Sentinel",
    purpose: "Tracks FDA guidance shifts and flags strategic implications for AI-enabled trial design.",
    status: "Monitoring",
    latestInsight: "The latest draft guidance increases the value of explainability language in founder-facing collateral.",
  },
  {
    id: "agent-2",
    name: "Target Cartographer",
    purpose: "Monitors structural biology and target fit for current therapeutic priorities.",
    status: "Online",
    latestInsight: "Pocket-confidence variance fell on the lead inflammation target, improving follow-up confidence for this week.",
  },
  {
    id: "agent-3",
    name: "Capital Scout",
    purpose: "Surfaces grants, competitions, and strategic partnership openings aligned to platform maturity.",
    status: "Drafting",
    latestInsight: "Two near-term grant calls favor translational platform narratives over wet-lab scale claims.",
  },
];
