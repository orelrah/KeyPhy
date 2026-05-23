import type { ResearchItem, SignalItem } from "@/types/feeds";

export const mockSignals: SignalItem[] = [
  {
    id: "signal-1",
    title: "FDA Watch",
    summary: "Draft guidance on AI/ML in clinical trial design was published with new emphasis on traceability.",
    source: "Regulatory feed",
    timeLabel: "1 hour ago",
    category: "Regulatory",
  },
  {
    id: "signal-2",
    title: "New Papers",
    summary: "A structure-prediction paper improved ligand binding estimation under sparse conditions.",
    source: "Research scan",
    timeLabel: "3 hours ago",
    category: "Science",
  },
  {
    id: "signal-3",
    title: "Pharma Watch",
    summary: "A major pharma team expanded its AI-enabled inflammation discovery push.",
    source: "Market intelligence",
    timeLabel: "Yesterday",
    category: "Market",
  },
  {
    id: "signal-4",
    title: "Opportunity Pulse",
    summary: "An EU innovation fund opened a deadline compatible with the next platform narrative milestone.",
    source: "Opportunity scan",
    timeLabel: "2 days left",
    category: "Funding",
  },
];

export const mockResearchItems: ResearchItem[] = [
  {
    id: "research-1",
    title: "Pocket-aware structure prediction improves kinase prioritization under sparse priors",
    summary: "Relevant for narrowing computational effort on the inflammation program without implying full target validation.",
    source: "bioRxiv",
    tags: ["Structure", "Kinase", "Screening"],
    dateLabel: "Today",
  },
  {
    id: "research-2",
    title: "Interpretable multimodal models for translational biomarker selection",
    summary: "Useful for future positioning around explainable discovery systems and investor storytelling.",
    source: "Nature Machine Intelligence",
    tags: ["Biomarkers", "Models", "Explainability"],
    dateLabel: "Yesterday",
  },
  {
    id: "research-3",
    title: "Adaptive wet-lab feedback loops reduce candidate drift in discovery platforms",
    summary: "Highlights how platform claims should stay grounded in loop quality and experimental cadence.",
    source: "Cell Systems",
    tags: ["Platform", "Feedback", "Operations"],
    dateLabel: "This week",
  },
  {
    id: "research-4",
    title: "Causal ranking methods for prioritizing translational hypotheses",
    summary: "Suggests a usable framework for separating novel science from strategically actionable science.",
    source: "ArXiv",
    tags: ["Causality", "Ranking", "Strategy"],
    dateLabel: "This week",
  },
];
