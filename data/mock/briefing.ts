import type { BriefingSection } from "@/types/feeds";

export const mockBriefing: BriefingSection[] = [
  {
    id: "briefing-1",
    label: "Founder Lens",
    body: "Three signals converged overnight: a credible AI/ML regulatory design update, a target structure improvement relevant to the inflammation program, and a grant window that favors platform translation over pure discovery. The strategic recommendation is to keep the morning focused on decision quality, not inbox volume.",
    sourceTag: "KeyPhy Executive Synthesis",
  },
  {
    id: "briefing-2",
    label: "Science Watch",
    body: "A newly surfaced paper reports improved binding pocket prediction under sparse structural priors. It does not de-risk the full program, but it meaningfully sharpens where computational effort should be spent for the next internal sprint.",
    sourceTag: "Research Intelligence Mock Feed",
  },
  {
    id: "briefing-3",
    label: "Execution Note",
    body: "Two pending founder tasks remain leverage points: the partner narrative for pharma outreach and the internal task reshuffle across this week. Completing those before midday keeps the afternoon available for higher-conviction research review.",
    sourceTag: "Task and Opportunity Synthesis",
  },
];
