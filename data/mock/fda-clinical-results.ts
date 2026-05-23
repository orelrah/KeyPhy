import type { StagedClinicalTrialSourceItem } from "@/types/fda";

export const stagedClinicalTrialResults: StagedClinicalTrialSourceItem[] = [
  {
    id: "fda-source-novalynx-201",
    title: "NovaLynx reports Phase 2 signal in refractory NSCLC cohort",
    publisher: "NovaLynx Therapeutics",
    url: "https://example.com/novalynx-phase-2-nsclc",
    company: "NovaLynx Therapeutics",
    drug: "NVX-201",
    indication: "Non-small cell lung cancer",
    phase: "Phase 2",
    outcome: "positive",
    announcedAt: "2026-04-18T08:00:00.000Z",
    summary:
      "The company reported improved progression-free survival versus historical control, with manageable safety and clearer biomarker separation in the high-expression subgroup.",
    tags: ["oncology", "biomarker", "nsclc"],
  },
  {
    id: "fda-source-cyton-88",
    title: "Cyton Bio shares mixed interim readout for inflammatory bowel program",
    publisher: "Cyton Bio",
    url: "https://example.com/cyton-ibd-interim",
    company: "Cyton Bio",
    drug: "CYT-88",
    indication: "Ulcerative colitis",
    phase: "Phase 2",
    outcome: "mixed",
    announcedAt: "2026-04-15T11:30:00.000Z",
    summary:
      "Clinical response improved in the higher-dose arm, but remission endpoints were inconsistent and the company signaled further dose refinement before expansion.",
    tags: ["immunology", "ibd", "dose-response"],
  },
  {
    id: "fda-source-orbital-14",
    title: "Orbital Medicines notes Phase 1 tolerability challenge in CNS asset",
    publisher: "Orbital Medicines",
    url: "https://example.com/orbital-cns-phase-1",
    company: "Orbital Medicines",
    drug: "ORB-14",
    indication: "Parkinson's disease",
    phase: "Phase 1",
    outcome: "negative",
    announcedAt: "2026-04-12T15:15:00.000Z",
    summary:
      "Dose-limiting adverse events narrowed the escalation window, reducing near-term confidence in the original development path and pushing the sponsor toward formulation review.",
    tags: ["cns", "safety", "dose-limiting"],
  },
];