import type { OpportunityItem } from "@/types/feeds";

export const mockOpportunities: OpportunityItem[] = [
  {
    id: "opp-1",
    title: "EU Horizon AI for Translational Discovery",
    summary: "Grant fit is strongest if positioned around platform acceleration with tight therapeutic focus.",
    type: "Grant",
    deadline: "May 28, 2026",
    value: "EUR 2.4M",
  },
  {
    id: "opp-2",
    title: "Inflammation partnership scouting window",
    summary: "Three midsize pharma groups are visibly expanding early-discovery AI collaborations this quarter.",
    type: "Partnership",
    deadline: "Rolling",
    value: "Strategic",
  },
  {
    id: "opp-3",
    title: "Founder showcase for computational therapeutics",
    summary: "Useful for talent and investor signaling, but lower leverage than grant preparation.",
    type: "Competition",
    deadline: "June 14, 2026",
    value: "Visibility",
  },
  {
    id: "opp-4",
    title: "Platform narrative refresh for Q3 fundraising prep",
    summary: "Internal strategic workstream to align science, execution, and capital language before outreach.",
    type: "Strategic",
    deadline: "This quarter",
    value: "High leverage",
  },
];
