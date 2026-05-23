import type { StagedRegulatoryPathwaySourceItem } from "@/types/fda";

export const stagedRegulatoryPathwayMapping: StagedRegulatoryPathwaySourceItem[] = [
  {
    id: "fda-pathway-novalynx-201",
    title: "NovaLynx outlines the staged regulatory path for NVX-201 in NSCLC",
    publisher: "NovaLynx Therapeutics",
    url: "https://example.com/novalynx-regulatory-path-nvx-201",
    company: "NovaLynx Therapeutics",
    drug: "NVX-201",
    indication: "Non-small cell lung cancer",
    announcedAt: "2026-04-18T09:00:00.000Z",
    summary:
      "The sponsor framed an end-of-Phase-2 interaction around biomarker-enriched efficacy, a contemporaneous safety update, and a staged briefing package before any registrational commitment.",
    stageTitle: "End-of-Phase-2 interaction planning",
    stageStatus: "active",
    requiredDocuments: [
      {
        name: "End-of-Phase-2 briefing package",
        status: "required",
        summary: "A focused briefing package is needed to frame the biomarker-selected efficacy story and the proposed registrational path.",
      },
      {
        name: "Integrated safety update",
        status: "required",
        summary: "The current path assumes an updated safety synthesis across exposed patients before a registration-oriented discussion.",
      },
      {
        name: "Biomarker subgroup analysis plan",
        status: "likely-required",
        summary: "The subgroup analysis approach appears necessary to support why the high-expression cohort can anchor the next-stage path.",
      },
    ],
    openQuestions: [
      "It remains unresolved whether the biomarker-enriched subgroup is strong enough to support a registrational framing rather than a confirmatory Phase 3 reset.",
      "Comparator expectations remain explicit open work because the staged update does not confirm whether historical control remains acceptable.",
    ],
    verificationStatus: "needs-review",
    verificationRationale:
      "The staged material describes a plausible pathway stage, but it does not yet verify FDA alignment on comparator strategy or the registrational acceptability of the subgroup plan.",
    tags: ["oncology", "regulatory", "nsclc", "briefing-package"],
  },
];