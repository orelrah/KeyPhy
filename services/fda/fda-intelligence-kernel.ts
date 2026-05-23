import type {
  ClinicalTrialResultRecord,
  FdaCanonicalProgramIdentity,
  FdaFinding,
  FdaKernelMetrics,
  FdaKernelState,
  FdaNormalizedRecord,
  FdaProgramStatus,
  FdaRawSource,
  FdaRegulatoryPathwayView,
  FdaVerificationDecision,
  FdaVerificationDecisionStatus,
  FdaWorkflowSlice,
  FollowUpTaskSuggestion,
  TrialOutcome,
} from "@/types/fda";
import type { FdaClinicalTrialSourcePayload, FdaRegulatoryPathwaySourcePayload } from "@/services/fda/fda-source-ports";
import type { FdaClinicalWorkspaceView, FdaPathwayWorkspaceView } from "@/types/fda-workspace";
import type { FindingDraft, FindingRecord, FindingType, SourceRecord, StructuredSummary } from "@/types/platform";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function buildProgramId(item: Pick<FdaCanonicalProgramIdentity, "company" | "drug" | "indication">) {
  return `program-${slugify(`${item.company}-${item.drug}-${item.indication}`)}`;
}

function buildEntityIds(program: Pick<FdaCanonicalProgramIdentity, "company" | "drug" | "indication">) {
  return [
    `company-${slugify(program.company)}`,
    `drug-${slugify(program.drug)}`,
    `indication-${slugify(program.indication)}`,
    `program-${slugify(`${program.company}-${program.drug}-${program.indication}`)}`,
  ];
}

function signalFromOutcome(outcome: TrialOutcome) {
  if (outcome === "positive") {
    return "accelerating" as const;
  }

  if (outcome === "negative") {
    return "at-risk" as const;
  }

  return "watch" as const;
}

function confidenceFromPhase(phase: FdaNormalizedRecord["phase"]) {
  if (phase === "Phase 3") {
    return "high" as const;
  }

  if (phase === "Phase 2") {
    return "medium" as const;
  }

  return "low" as const;
}

function findingTypeFromOutcome(outcome: TrialOutcome): FindingType {
  if (outcome === "positive") {
    return "trial-outcome";
  }

  if (outcome === "mixed") {
    return "competitive-signal";
  }

  return "follow-up";
}

function programStatusFromOutcome(outcome: TrialOutcome): FdaProgramStatus {
  if (outcome === "positive") {
    return "advancing";
  }

  if (outcome === "negative") {
    return "blocked";
  }

  return "monitor";
}

function nextClinicalQuestion(program: Pick<FdaCanonicalProgramIdentity, "company" | "drug" | "indication">, outcome: TrialOutcome, phase: FdaNormalizedRecord["phase"]) {
  if (outcome === "positive") {
    return `Determine whether ${program.company} can translate the ${phase?.toLowerCase() ?? "current"} signal in ${program.indication} into a registration-quality path.`;
  }

  if (outcome === "negative") {
    return `Decide whether ${program.company} has a credible recovery path for ${program.drug} in ${program.indication}.`;
  }

  return `Clarify what additional evidence would upgrade confidence in ${program.drug} for ${program.indication}.`;
}

function ambiguityNotesForOutcome(item: FdaClinicalTrialSourcePayload) {
  if (item.clinicalResult.outcome === "positive") {
    return [
      "The staged signal is source-backed, but it does not yet confirm a registrationally acceptable control strategy.",
      `The ${item.clinicalResult.phase.toLowerCase()} update still leaves open whether subgroup performance will generalize across the broader ${item.program.indication} population.`,
    ];
  }

  if (item.clinicalResult.outcome === "negative") {
    return [
      "The available source supports a setback, but it does not yet establish whether the program is irrecoverable or merely reformulating.",
      "No authoritative source yet resolves how much of the issue is dose, formulation, or broader mechanism risk.",
    ];
  }

  if (item.clinicalResult.outcome === "pending") {
    return [
      "This beta path carries a source-backed registry record, but it does not adjudicate efficacy direction from ClinicalTrials.gov fields alone.",
      "Registry status, phase, and posted-results availability remain visible, while outcome interpretation stays explicitly unresolved.",
    ];
  }

  return [
    "The mixed readout leaves dose, subgroup, and endpoint interpretation explicitly unresolved.",
    "The current evidence does not verify whether the observed effect is durable enough to change the regulatory path.",
  ];
}

function weakInferenceNoteForOutcome(item: FdaClinicalTrialSourcePayload["clinicalResult"]) {
  if (item.outcome === "positive") {
    return `This remains a ${item.phase.toLowerCase()} source-backed signal, not verified proof of registrational readiness.`;
  }

  if (item.outcome === "negative") {
    return "The setback is explicit, but the staged material does not yet prove the absence of a viable recovery path.";
  }

  if (item.outcome === "pending") {
    return "This live registry record is preserved as source-backed context, but the beta path does not treat registry fields alone as a directional clinical conclusion.";
  }

  return "The current source supports active monitoring, but any forward-looking read is still a weak inference until the next source-backed update lands.";
}

function verificationStatusForOutcome(item: FdaClinicalTrialSourcePayload["clinicalResult"]): FdaVerificationDecisionStatus {
  if (item.outcome === "positive" && item.phase === "Phase 3") {
    return "supported";
  }

  if (item.outcome === "negative") {
    return "inconclusive";
  }

  return "needs-review";
}

function verificationRationaleForClinical(item: FdaClinicalTrialSourcePayload["clinicalResult"]) {
  if (item.outcome === "positive") {
    return "The source supports a meaningful efficacy signal, but the staged package does not yet verify a settled registrational path or confirmatory design.";
  }

  if (item.outcome === "negative") {
    return "The source supports a material setback, but the recovery implications remain unresolved because the staged data does not rule out reformulation or protocol changes.";
  }

  if (item.outcome === "pending") {
    return "The ClinicalTrials.gov beta path preserves official registry facts, but this slice does not treat registry fields alone as sufficient to verify a directional clinical claim.";
  }

  return "The source supports an active clinical signal, but endpoint consistency and dose interpretation still require explicit review before the claim can be treated as verified.";
}

function mergePrograms(programs: FdaCanonicalProgramIdentity[]) {
  return Array.from(
    programs.reduce((accumulator, program) => {
      const existing = accumulator.get(program.id);

      if (!existing) {
        accumulator.set(program.id, program);
        return accumulator;
      }

      accumulator.set(program.id, {
        ...existing,
        currentPhase: program.currentPhase ?? existing.currentPhase,
        latestOutcome: program.latestOutcome ?? existing.latestOutcome,
        latestSignal: program.latestSignal ?? existing.latestSignal,
        latestStatus: program.latestStatus ?? existing.latestStatus,
        sourceIds: Array.from(new Set([...existing.sourceIds, ...program.sourceIds])),
        workflowIds: Array.from(new Set([...existing.workflowIds, ...program.workflowIds])),
        lastUpdatedAt: existing.lastUpdatedAt > program.lastUpdatedAt ? existing.lastUpdatedAt : program.lastUpdatedAt,
      });
      return accumulator;
    }, new Map<string, FdaCanonicalProgramIdentity>()),
  ).map(([, program]) => program);
}

export function buildClinicalTrialResultsSlice(results: FdaClinicalTrialSourcePayload[]): FdaWorkflowSlice {
  const createdAt = new Date().toISOString();
  const warningMessages: string[] = [];
  const rawSources = [] as FdaWorkflowSlice["rawSources"];
  const evidenceFragments = [] as FdaWorkflowSlice["evidenceFragments"];
  const normalizedRecords = [] as FdaWorkflowSlice["normalizedRecords"];
  const findings = [] as FdaWorkflowSlice["findings"];
  const openQuestions = [] as FdaWorkflowSlice["openQuestions"];
  const verificationDecisions = [] as FdaWorkflowSlice["verificationDecisions"];
  const canonicalPrograms = [] as FdaWorkflowSlice["canonicalPrograms"];

  for (const item of results) {
    if (!item.source.id || !item.source.title || !item.program.company || !item.program.drug || !item.program.indication || !item.clinicalResult.summary) {
      warningMessages.push(`A clinical source was skipped because required data was missing: ${item.source.title || item.source.id || "unknown source"}.`);
      continue;
    }

    const program = {
      company: item.program.company,
      drug: item.program.drug,
      indication: item.program.indication,
    };
    const programId = buildProgramId(program);
    const sourceAuthority = item.source.authority ?? item.source.publisher;
    const signal = signalFromOutcome(item.clinicalResult.outcome);
    const confidence = confidenceFromPhase(item.clinicalResult.phase);
    const rawSourceId = item.source.id;
    const evidenceId = `evidence-${item.source.id}`;
    const normalizedRecordId = `record-${item.source.id}`;
    const findingId = `finding-${item.source.id}`;
    const openQuestionId = `question-${item.source.id}`;
    const verificationDecisionId = `verification-${item.source.id}`;

    rawSources.push({
      id: rawSourceId,
      workflowId: "clinical-trial-results",
      programId,
      sourceMode: item.source.sourceMode,
      sourceCategory: "clinical-update",
      title: item.source.title,
      sourceAuthority,
      company: item.program.company,
      drug: item.program.drug,
      indication: item.program.indication,
      announcedAt: item.source.announcedAt,
      url: item.source.url,
      summary: item.clinicalResult.summary,
      tags: item.clinicalResult.tags,
      capturedAt: createdAt,
    });

    evidenceFragments.push({
      id: evidenceId,
      workflowId: "clinical-trial-results",
      programId,
      rawSourceId,
      kind: "summary",
      excerpt: item.clinicalResult.summary,
      sourceTitle: item.source.title,
      sourceAuthority,
      sourceUrl: item.source.url,
      sourceDate: item.source.announcedAt,
      locator: "summary",
    });

    normalizedRecords.push({
      id: normalizedRecordId,
      workflowId: "clinical-trial-results",
      programId,
      type: "clinical-trial-result",
      title: item.source.title,
      summary: item.clinicalResult.summary,
      evidenceFragmentIds: [evidenceId],
      rawSourceIds: [rawSourceId],
      phase: item.clinicalResult.phase,
      outcome: item.clinicalResult.outcome,
      signal,
      confidence,
      announcedAt: item.source.announcedAt,
      tags: item.clinicalResult.tags,
    });

    findings.push({
      id: findingId,
      workflowId: "clinical-trial-results",
      programId,
      normalizedRecordIds: [normalizedRecordId],
      title: `${item.program.company} / ${item.program.drug}`,
      claim: `${item.clinicalResult.phase} ${item.clinicalResult.outcome} signal in ${item.program.indication}. ${item.clinicalResult.summary}`,
      relevance: item.clinicalResult.outcome === "positive" ? "high" : "medium",
      signal,
      confidence,
      status: "draft",
      ambiguityNotes: ambiguityNotesForOutcome(item),
      weakInferenceNote: weakInferenceNoteForOutcome(item.clinicalResult),
      createdAt,
    });

    openQuestions.push({
      id: openQuestionId,
      workflowId: "clinical-trial-results",
      programId,
      normalizedRecordIds: [normalizedRecordId],
      question: nextClinicalQuestion(program, item.clinicalResult.outcome, item.clinicalResult.phase),
      status: "open",
      createdAt,
    });

    verificationDecisions.push({
      id: verificationDecisionId,
      workflowId: "clinical-trial-results",
      programId,
      targetType: "finding",
      targetId: findingId,
      status: verificationStatusForOutcome(item.clinicalResult),
      rationale: verificationRationaleForClinical(item.clinicalResult),
      normalizedRecordIds: [normalizedRecordId],
      evidenceFragmentIds: [evidenceId],
      decidedAt: createdAt,
    });

    canonicalPrograms.push({
      id: programId,
      company: item.program.company,
      drug: item.program.drug,
      indication: item.program.indication,
      currentPhase: item.clinicalResult.phase,
      latestOutcome: item.clinicalResult.outcome,
      latestSignal: signal,
      latestStatus: programStatusFromOutcome(item.clinicalResult.outcome),
      sourceIds: [rawSourceId],
      workflowIds: ["clinical-trial-results"],
      lastUpdatedAt: item.source.announcedAt ?? createdAt,
    });
  }

  if (results.length === 0) {
    warningMessages.push("No clinical trial sources were available for this FDA run.");
  }

  return {
    workflowId: "clinical-trial-results",
    summaryTitle: rawSources.length ? `${rawSources.length} clinical sources normalized into traceable FDA records` : "No clinical trial sources were normalized",
    rawSources,
    evidenceFragments,
    normalizedRecords,
    findings,
    openQuestions,
    pathwayStages: [],
    requiredDocuments: [],
    verificationDecisions,
    canonicalPrograms: mergePrograms(canonicalPrograms),
    warningMessages,
  };
}

export function buildRegulatoryPathwaySlice(results: FdaRegulatoryPathwaySourcePayload[]): FdaWorkflowSlice {
  const createdAt = new Date().toISOString();
  const warningMessages: string[] = [];
  const rawSources = [] as FdaWorkflowSlice["rawSources"];
  const evidenceFragments = [] as FdaWorkflowSlice["evidenceFragments"];
  const normalizedRecords = [] as FdaWorkflowSlice["normalizedRecords"];
  const openQuestions = [] as FdaWorkflowSlice["openQuestions"];
  const pathwayStages = [] as FdaWorkflowSlice["pathwayStages"];
  const requiredDocuments = [] as FdaWorkflowSlice["requiredDocuments"];
  const verificationDecisions = [] as FdaWorkflowSlice["verificationDecisions"];
  const canonicalPrograms = [] as FdaWorkflowSlice["canonicalPrograms"];

  for (const item of results) {
    if (!item.source.id || !item.pathwayAssessment.stage.title || !item.program.company || !item.program.drug || !item.program.indication || !item.pathwayAssessment.summary) {
      warningMessages.push(`A staged regulatory pathway source was skipped because required data was missing: ${item.source.title || item.source.id || "unknown source"}.`);
      continue;
    }

    const program = {
      company: item.program.company,
      drug: item.program.drug,
      indication: item.program.indication,
    };
    const programId = buildProgramId(program);
    const sourceAuthority = item.source.authority ?? item.source.publisher;
    const rawSourceId = item.source.id;
    const normalizedRecordId = `record-${item.source.id}`;
    const stageId = `stage-${item.source.id}`;
    const stageEvidenceId = `evidence-${item.source.id}-stage`;

    rawSources.push({
      id: rawSourceId,
      workflowId: "regulatory-pathway-mapping",
      programId,
      sourceMode: "staged",
      sourceCategory: "regulatory-update",
      title: item.source.title,
      sourceAuthority,
      company: item.program.company,
      drug: item.program.drug,
      indication: item.program.indication,
      announcedAt: item.source.announcedAt,
      url: item.source.url,
      summary: item.pathwayAssessment.summary,
      tags: item.pathwayAssessment.tags,
      capturedAt: createdAt,
    });

    evidenceFragments.push({
      id: stageEvidenceId,
      workflowId: "regulatory-pathway-mapping",
      programId,
      rawSourceId,
      kind: "pathway-stage",
      excerpt: item.pathwayAssessment.summary,
      sourceTitle: item.source.title,
      sourceAuthority,
      sourceUrl: item.source.url,
      sourceDate: item.source.announcedAt,
      locator: item.pathwayAssessment.stage.title,
    });

    normalizedRecords.push({
      id: normalizedRecordId,
      workflowId: "regulatory-pathway-mapping",
      programId,
      type: "regulatory-pathway-brief",
      title: item.pathwayAssessment.stage.title,
      summary: item.pathwayAssessment.summary,
      evidenceFragmentIds: [stageEvidenceId],
      rawSourceIds: [rawSourceId],
      announcedAt: item.source.announcedAt,
      stageTitle: item.pathwayAssessment.stage.title,
      stageStatus: item.pathwayAssessment.stage.status,
      tags: item.pathwayAssessment.tags,
    });

    pathwayStages.push({
      id: stageId,
      workflowId: "regulatory-pathway-mapping",
      programId,
      title: item.pathwayAssessment.stage.title,
      status: item.pathwayAssessment.stage.status,
      summary: item.pathwayAssessment.summary,
      normalizedRecordIds: [normalizedRecordId],
      evidenceFragmentIds: [stageEvidenceId],
      sourceIds: [rawSourceId],
    });

    verificationDecisions.push({
      id: `verification-${item.source.id}-stage`,
      workflowId: "regulatory-pathway-mapping",
      programId,
      targetType: "pathway-stage",
      targetId: stageId,
      status: item.pathwayAssessment.verification.status,
      rationale: item.pathwayAssessment.verification.rationale,
      normalizedRecordIds: [normalizedRecordId],
      evidenceFragmentIds: [stageEvidenceId],
      decidedAt: createdAt,
    });

    for (const [index, document] of item.pathwayAssessment.requiredDocuments.entries()) {
      const documentId = `document-${item.source.id}-${slugify(document.name)}`;
      const documentEvidenceId = `evidence-${item.source.id}-document-${index + 1}`;

      evidenceFragments.push({
        id: documentEvidenceId,
        workflowId: "regulatory-pathway-mapping",
        programId,
        rawSourceId,
        kind: "required-document",
        excerpt: document.summary,
        sourceTitle: item.source.title,
        sourceAuthority,
        sourceUrl: item.source.url,
        sourceDate: item.source.announcedAt,
        locator: document.name,
      });

      requiredDocuments.push({
        id: documentId,
        workflowId: "regulatory-pathway-mapping",
        programId,
        name: document.name,
        status: document.status,
        summary: document.summary,
        pathwayStageId: stageId,
        normalizedRecordIds: [normalizedRecordId],
        evidenceFragmentIds: [documentEvidenceId],
        sourceIds: [rawSourceId],
      });

      verificationDecisions.push({
        id: `verification-${item.source.id}-document-${index + 1}`,
        workflowId: "regulatory-pathway-mapping",
        programId,
        targetType: "required-document",
        targetId: documentId,
        status: document.status === "required" ? "needs-review" : "inconclusive",
        rationale: `${document.name} is source-backed in the staged pathway model, but the exact FDA expectation remains only partially verified at this slice depth.`,
        normalizedRecordIds: [normalizedRecordId],
        evidenceFragmentIds: [documentEvidenceId],
        decidedAt: createdAt,
      });
    }

    for (const [index, question] of item.pathwayAssessment.openQuestions.entries()) {
      openQuestions.push({
        id: `question-${item.source.id}-${index + 1}`,
        workflowId: "regulatory-pathway-mapping",
        programId,
        normalizedRecordIds: [normalizedRecordId],
        question,
        status: "open",
        createdAt,
        pathwayStageId: stageId,
      });
    }

    canonicalPrograms.push({
      id: programId,
      company: item.program.company,
      drug: item.program.drug,
      indication: item.program.indication,
      latestStatus: "monitor",
      sourceIds: [rawSourceId],
      workflowIds: ["regulatory-pathway-mapping"],
      lastUpdatedAt: item.source.announcedAt ?? createdAt,
    });
  }

  if (results.length === 0) {
    warningMessages.push("No staged regulatory pathway sources were available for this FDA run.");
  }

  return {
    workflowId: "regulatory-pathway-mapping",
    summaryTitle: rawSources.length ? `${rawSources.length} pathway sources persisted for staged regulatory mapping` : "No regulatory pathway sources were normalized",
    rawSources,
    evidenceFragments,
    normalizedRecords,
    findings: [],
    openQuestions,
    pathwayStages,
    requiredDocuments,
    verificationDecisions,
    canonicalPrograms: mergePrograms(canonicalPrograms),
    warningMessages,
  };
}

function buildSourceRecord(source: FdaRawSource, savedAt?: string): SourceRecord {
  return {
    id: source.id,
    departmentId: "fda",
    workflowId: source.workflowId,
    title: source.title,
    publisher: source.sourceAuthority,
    sourceAuthority: source.sourceAuthority,
    announcedAt: source.announcedAt ?? source.capturedAt,
    sourceType: source.sourceMode === "live" ? "live" : "staged",
    url: source.url,
    company: source.company,
    drug: source.drug,
    indication: source.indication,
    sourceCategory: source.sourceCategory,
    summary: source.summary,
    tags: source.tags,
    savedAt,
  };
}

function buildFindingDraft(finding: FdaFinding, record: FdaNormalizedRecord, source: FdaRawSource, verificationDecision?: FdaVerificationDecision): FindingDraft {
  return {
    id: finding.id,
    departmentId: "fda",
    sourceId: source.id,
    recordId: record.id,
    programId: finding.programId,
    entityIds: buildEntityIds({ company: source.company, drug: source.drug, indication: source.indication }),
    evidenceSourceIds: [source.id],
    normalizedRecordIds: finding.normalizedRecordIds,
    evidenceFragmentIds: record.evidenceFragmentIds,
    type: findingTypeFromOutcome(record.outcome ?? "pending"),
    title: finding.title,
    insight: finding.claim,
    relevance: finding.relevance,
    signal: finding.signal,
    confidence: finding.confidence,
    ambiguityNotes: finding.ambiguityNotes,
    weakInferenceNote: finding.weakInferenceNote,
    verificationDecisionId: verificationDecision?.id,
    verificationStatus: verificationDecision?.status,
    verificationRationale: verificationDecision?.rationale,
    sourceTitle: source.title,
    sourceAuthority: source.sourceAuthority,
    sourceUrl: source.url,
  };
}

function buildClinicalTaskSuggestion(record: ClinicalTrialResultRecord, source: SourceRecord, finding: FindingDraft): FollowUpTaskSuggestion {
  const priority = record.outcome === "positive" ? "High" : record.outcome === "mixed" ? "Medium" : "Critical";
  const group = record.outcome === "negative" ? "Today" : "This Week";
  const rationaleByOutcome: Record<TrialOutcome, string> = {
    positive: "Pressure-test whether the source-backed signal is strong enough to change timing, partnering posture, or conviction.",
    mixed: "Resolve whether dose, subgroup, or endpoint ambiguity keeps this program in the active clinical map.",
    negative: "Reassess whether the setback changes the competitive landscape or creates whitespace for a better-positioned asset.",
    pending: "Prepare a founder-grade decision frame before the next source-backed update lands.",
  };

  return {
    id: `task-${record.normalizedRecordId}`,
    workflowId: "clinical-trial-results",
    sourceId: source.id,
    findingId: finding.id,
    recordId: record.normalizedRecordId,
    normalizedRecordIds: [record.normalizedRecordId],
    programId: record.programId,
    title: `Review ${record.company} ${record.drug} ${record.phase} outcome`,
    detail: `Turn the ${record.indication} readout into a decision note covering signal quality, confidence, unresolved ambiguity, and concrete next moves.`,
    priority,
    group,
    dueLabel: group === "Today" ? "Today" : "This week",
    origin: {
      departmentId: "fda",
      workflowId: "clinical-trial-results",
      sourceId: source.id,
      recordId: record.normalizedRecordId,
      programId: record.programId,
      entityIds: buildEntityIds({ company: record.company, drug: record.drug, indication: record.indication }),
      normalizedRecordIds: [record.normalizedRecordId],
      findingId: finding.id,
      sourceTitle: source.title,
      publisher: source.publisher,
      sourceAuthority: source.sourceAuthority,
      headline: record.headline,
      company: record.company,
      drug: record.drug,
      indication: record.indication,
      phase: record.phase,
      outcome: record.outcome,
      signal: record.signal,
      announcedAt: record.announcedAt,
    },
    rationale: rationaleByOutcome[record.outcome],
  };
}

export function buildWorkspaceMetrics(state: FdaKernelState): FdaKernelMetrics {
  return {
    canonicalProgramCount: state.canonicalPrograms.length,
    rawSourceCount: state.rawSources.length,
    evidenceFragmentCount: state.evidenceFragments.length,
    normalizedRecordCount: state.normalizedRecords.length,
    draftFindingCount: state.findings.filter((finding) => finding.status === "draft").length,
    promotedFindingCount: state.findings.filter((finding) => finding.status === "promoted").length,
    openQuestionCount: state.openQuestions.length,
    pathwayStageCount: state.pathwayStages.length,
    requiredDocumentCount: state.requiredDocuments.length,
    verificationDecisionCount: state.verificationDecisions.length,
  };
}

function buildClinicalSummary(records: ClinicalTrialResultRecord[], metrics: FdaKernelMetrics): StructuredSummary {
  if (records.length === 0) {
    return {
      title: "No clinical trial intelligence was available.",
      overview: "The FDA workspace is live, but there were no clinical trial sources to normalize for this run.",
      keyPoints: ["Clinical trial results will appear here once a clinical source is available for the run."],
      risks: ["Without a source-backed clinical record set, the workspace cannot promote findings or create linked clinical tasks."],
      implications: ["The application boundary is ready, but the clinical slice is currently waiting on live beta or staged source input."],
    };
  }

  const draftCount = records.filter((record) => record.findingStatus === "draft").length;
  const promotedCount = records.filter((record) => record.findingStatus === "promoted").length;
  const needsReviewCount = records.filter((record) => record.verificationStatus === "needs-review").length;
  const inconclusiveCount = records.filter((record) => record.verificationStatus === "inconclusive").length;

  return {
    title: `${records.length} clinical records normalized with explicit provenance`,
    overview: `${metrics.canonicalProgramCount} canonical programs are now carried inside the FDA kernel with raw sources, evidence fragments, normalized records, findings, and open questions stitched together.`,
    keyPoints: records.slice(0, 3).map((record) => `${record.company}: ${record.phase} ${record.outcome} signal in ${record.indication} from ${record.sourceAuthority}.`),
    risks: [
      `${records.filter((record) => record.signal === "at-risk").length} programs are currently at-risk and should stay explicitly unresolved until stronger source-backed evidence arrives.`,
      `${records.filter((record) => record.outcome === "mixed").length} records remain ambiguity-heavy and should not be treated as settled directional evidence.`,
      `${needsReviewCount + inconclusiveCount} clinical records still sit below supported verification and should not be read as settled evidence.`,
    ],
    implications: [
      "Every clinical claim now resolves back through normalized records to evidence fragments and raw sources.",
      "Promoting a finding does not erase ambiguity or verification status; those stay explicit in the write model.",
      `${draftCount} findings remain draft while ${promotedCount} have been explicitly promoted; promotion and verification are not the same thing.`,
    ],
  };
}

function buildPathwaySummary(pathways: FdaRegulatoryPathwayView[], metrics: FdaKernelMetrics): StructuredSummary {
  if (pathways.length === 0) {
    return {
      title: "Regulatory pathway mapping is staged but empty.",
      overview: "The shallow pathway slice is wired through the FDA boundary, but no staged pathway sources were available for this run.",
      keyPoints: ["Pathway stages and required documents will surface here once staged pathway inputs are present."],
      risks: ["Without staged pathway sources, the workflow cannot persist source-backed stages or required documents."],
      implications: ["The boundary is structurally ready for pathway mapping without introducing live ingestion or broader orchestration."],
    };
  }

  return {
    title: `${metrics.pathwayStageCount} pathway stages and ${metrics.requiredDocumentCount} required documents persisted`,
    overview: "Regulatory pathway mapping remains intentionally shallow in slice 1, but it is now a real persisted workflow with source-backed stages, documents, open questions, and verification decisions.",
    keyPoints: pathways.flatMap((pathway) => pathway.stages.map((stage) => `${pathway.company}: ${stage.title} is currently ${stage.status}.`)).slice(0, 3),
    risks: [
      `${metrics.openQuestionCount} FDA questions remain open across the combined workspace and should stay explicit rather than being auto-resolved.`,
      `${metrics.verificationDecisionCount} verification decisions are compatibility-level decisions, not final regulatory conclusions.`,
      "This pathway map is source-backed and useful, but still staged and intentionally shallow rather than final regulatory guidance.",
    ],
    implications: [
      "Pathway stages and required documents are now persisted against the same canonical program identity used by the clinical slice.",
      "The staged pathway model preserves source metadata and URLs so future live adapters can plug into the same provenance chain.",
    ],
  };
}

export function buildClinicalWorkspaceView(state: FdaKernelState): FdaClinicalWorkspaceView {
  const clinicalSources = state.rawSources.filter((source) => source.workflowId === "clinical-trial-results");
  const sourceById = new Map(clinicalSources.map((source) => [source.id, source]));
  const findingsByRecordId = new Map(
    state.findings
      .filter((finding) => finding.workflowId === "clinical-trial-results")
      .flatMap((finding) => finding.normalizedRecordIds.map((recordId) => [recordId, finding] as const)),
  );
  const verificationByTargetId = new Map(
    state.verificationDecisions
      .filter((decision) => decision.workflowId === "clinical-trial-results")
      .map((decision) => [decision.targetId, decision]),
  );

  const records = state.normalizedRecords
    .filter((record) => record.workflowId === "clinical-trial-results")
    .slice()
    .sort((left, right) => (right.announcedAt ?? "").localeCompare(left.announcedAt ?? ""))
    .flatMap((record) => {
      const source = sourceById.get(record.rawSourceIds[0] ?? "");
      const finding = findingsByRecordId.get(record.id);
      const verificationDecision = finding ? verificationByTargetId.get(finding.id) : undefined;

      if (!source || !finding || !record.phase || !record.outcome || !record.signal || !record.confidence || !record.announcedAt) {
        return [];
      }

      const questions = state.openQuestions
        .filter((question) => question.workflowId === "clinical-trial-results" && question.normalizedRecordIds.includes(record.id))
        .map((question) => question.question);

      return [
        {
          id: record.id,
          normalizedRecordId: record.id,
          sourceId: source.id,
          findingId: finding.id,
          verificationDecisionId: verificationDecision?.id ?? `verification-missing-${record.id}`,
          findingStatus: finding.status,
          verificationStatus: verificationDecision?.status ?? "needs-review",
          verificationRationale: verificationDecision?.rationale,
          programId: record.programId,
          company: source.company,
          drug: source.drug,
          indication: source.indication,
          phase: record.phase,
          outcome: record.outcome,
          signal: record.signal,
          confidence: record.confidence,
          headline: record.title,
          summary: record.summary,
          announcedAt: record.announcedAt,
          questions,
          ambiguity: finding.ambiguityNotes,
          weakInferenceNote: finding.weakInferenceNote,
          tags: record.tags,
          sourceTitle: source.title,
          sourceAuthority: source.sourceAuthority,
          sourceUrl: source.url,
        } satisfies ClinicalTrialResultRecord,
      ];
    });

  const sourceRefs = clinicalSources.map((source) => buildSourceRecord(source, source.pinnedAt));
  const recordById = new Map(state.normalizedRecords.map((record) => [record.id, record]));
  const suggestedFindings = records.flatMap((record) => {
    const source = sourceById.get(record.sourceId);
    const finding = findingsByRecordId.get(record.normalizedRecordId);
    const normalizedRecord = recordById.get(record.normalizedRecordId);

    if (!source || !finding || !normalizedRecord || finding.status !== "draft") {
      return [];
    }

    return [buildFindingDraft(finding, normalizedRecord, source, verificationByTargetId.get(finding.id))];
  });
  const sourceRecordById = new Map(sourceRefs.map((source) => [source.id, source]));
  const findingByRecordId = new Map(suggestedFindings.map((finding) => [finding.recordId, finding]));
  const suggestedTasks = records.flatMap((record) => {
    const source = sourceRecordById.get(record.sourceId);
    const finding = findingByRecordId.get(record.normalizedRecordId);

    if (!source || !finding) {
      return [];
    }

    return [buildClinicalTaskSuggestion(record, source, finding)];
  });

  return {
    summary: buildClinicalSummary(records, buildWorkspaceMetrics(state)),
    records,
    sourceRefs,
    suggestedFindings,
    suggestedTasks,
    warnings: state.workflowRuns
      .filter((run) => run.workflowId === "clinical-trial-results")
      .slice(-1)
      .flatMap((run) => run.warningMessages),
  };
}

export function buildPathwayWorkspaceView(state: FdaKernelState): FdaPathwayWorkspaceView {
  const sourcesById = new Map(
    state.rawSources
      .filter((source) => source.workflowId === "regulatory-pathway-mapping")
      .map((source) => [source.id, source]),
  );
  const programs = state.canonicalPrograms.filter((program) => program.workflowIds.includes("regulatory-pathway-mapping"));

  const pathways = programs
    .map((program) => ({
      programId: program.id,
      company: program.company,
      drug: program.drug,
      indication: program.indication,
      sources: Array.from(sourcesById.values())
        .filter((source) => source.programId === program.id)
        .map((source) => ({
          id: source.id,
          title: source.title,
          sourceAuthority: source.sourceAuthority,
          announcedAt: source.announcedAt,
          url: source.url,
          summary: source.summary,
        })),
      stages: state.pathwayStages.filter((stage) => stage.programId === program.id),
      requiredDocuments: state.requiredDocuments.filter((document) => document.programId === program.id),
      openQuestions: state.openQuestions.filter((question) => question.workflowId === "regulatory-pathway-mapping" && question.programId === program.id),
      verificationDecisions: state.verificationDecisions.filter(
        (decision) => decision.workflowId === "regulatory-pathway-mapping" && decision.programId === program.id,
      ),
    }))
    .filter((pathway) => pathway.sources.length || pathway.stages.length || pathway.requiredDocuments.length)
    .sort((left, right) => right.programId.localeCompare(left.programId));

  return {
    summary: buildPathwaySummary(pathways, buildWorkspaceMetrics(state)),
    pathways,
    warnings: state.workflowRuns
      .filter((run) => run.workflowId === "regulatory-pathway-mapping")
      .slice(-1)
      .flatMap((run) => run.warningMessages),
  };
}

export function buildPinnedSourceRecords(state: FdaKernelState) {
  return state.rawSources
    .filter((source) => source.pinnedAt)
    .slice()
    .sort((left, right) => (right.pinnedAt ?? "").localeCompare(left.pinnedAt ?? ""))
    .map((source) => buildSourceRecord(source, source.pinnedAt));
}

export function buildPromotedFindingRecords(state: FdaKernelState) {
  const sourceById = new Map(state.rawSources.map((source) => [source.id, source]));
  const recordById = new Map(state.normalizedRecords.map((record) => [record.id, record]));
  const verificationByTargetId = new Map(state.verificationDecisions.map((decision) => [decision.targetId, decision]));

  return state.findings
    .filter((finding) => finding.status === "promoted")
    .slice()
    .sort((left, right) => (right.promotedAt ?? "").localeCompare(left.promotedAt ?? ""))
    .flatMap((finding) => {
      const record = recordById.get(finding.normalizedRecordIds[0] ?? "");
      const source = record ? sourceById.get(record.rawSourceIds[0] ?? "") : undefined;

      if (!record || !source) {
        return [];
      }

      return [
        {
          ...buildFindingDraft(finding, record, source, verificationByTargetId.get(finding.id)),
          savedAt: finding.promotedAt ?? finding.createdAt,
        } satisfies FindingRecord,
      ];
    });
}

export function buildFdaWorkspaceSummary(clinical: FdaClinicalWorkspaceView, pathway: FdaPathwayWorkspaceView, metrics: FdaKernelMetrics): StructuredSummary {
  return {
    title: `${metrics.canonicalProgramCount} canonical FDA programs with end-to-end provenance`,
    overview: "The FDA application boundary now serves one persisted slice-1 workspace: deeper clinical trial intelligence plus a structurally real staged regulatory pathway map.",
    keyPoints: [...clinical.summary.keyPoints.slice(0, 2), ...pathway.summary.keyPoints.slice(0, 1)].filter(Boolean),
    risks: [...clinical.summary.risks.slice(0, 1), ...pathway.summary.risks.slice(0, 1)].filter(Boolean),
    implications: [
      "No source-backed object in the workspace stands alone; each one resolves back to a raw source through persisted evidence and normalized records.",
      "Regulatory pathway mapping remains intentionally shallow, but it is now a real workflow boundary rather than a placeholder.",
    ],
  };
}