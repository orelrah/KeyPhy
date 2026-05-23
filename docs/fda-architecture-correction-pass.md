# FDA Architecture Correction Pass v3

## Scope Discipline Correction

The prior pass made an unapproved scope change. It effectively collapsed conceptual V1 from two FDA workflow families to one executable workflow family by redefining V1 around clinical trial results only.

That was not acceptable because architecture tightening does not authorize unilateral product-scope reduction. Scope reduction may be recommended, but it must be labeled as a recommendation and held for approval before it changes the baseline.

The corrected conceptual V1 baseline is now:

- one FDA module
- two V1 workflow families
  - Clinical Trial Results Intelligence
  - Regulatory Pathway Mapping

Both workflows remain in V1 conceptually.

Implementation depth is allowed to differ by slice. The first migration slice should prioritize Clinical Trial Results Intelligence because the current repo already contains staged derivation code there, while Regulatory Pathway Mapping currently exists only as an architectural requirement, not as a real implementation. That is an implementation-priority recommendation, not a conceptual scope reduction.

## Status

- This is still an architecture-only correction pass.
- No implementation, no UI redesign, no generalized orchestrator, no multi-agent design.
- The purpose of v3 is to correct both architecture quality and scope-control discipline.

## Current Repo Reality

This pass is grounded in the current repo files:

- `docs/fda-architecture-correction-pass.md`
- `components/departments/fda/fda-workspace.tsx`
- `services/platform/orchestrator-service.ts`
- `services/fda/fda-workflow-service.ts`
- `services/fda/fda-intelligence-kernel.ts`
- `services/fda/fda-kernel-repository.ts`
- `services/platform/findings-repository.ts`
- `services/platform/sources-repository.ts`
- `services/platform/memory-repository.ts`
- `services/platform/runs-repository.ts`
- `services/tasks/tasks-service.ts`
- `types/platform.ts`
- `types/fda.ts`
- `lib/constants.ts`

The repo still tells the following truth:

- `components/departments/fda/fda-workspace.tsx` is a client-side coordinator. It directly calls workflow execution, repository reads, save hooks, and task loading.
- `services/platform/orchestrator-service.ts` still mixes request validation, workflow execution, local run persistence, memory projection, finding persistence, source persistence, and task creation.
- `services/fda/fda-workflow-service.ts` only runs staged clinical trial result derivation.
- `services/fda/fda-intelligence-kernel.ts` is still a structured derivation kernel over shaped staged data. It is not yet a true ingestion engine, not yet a robust entity-resolution system, and not yet a reliable regulatory adjudication engine.
- `services/fda/fda-kernel-repository.ts` still persists one browser-local blob under `storageKeys.fdaKernel`, while tasks remain separately stored in `storageKeys.tasks`.
- The so-called platform repositories are FDA pass-through wrappers.
- `types/platform.ts` is still FDA-shaped, which means the current platform layer is nominal rather than real.
- There is no comparable live code path for Regulatory Pathway Mapping yet. Conceptually it belongs in V1, but the current codebase does not materially implement it.

Be explicit: the current codebase is still a structured client-side FDA kernel prototype centered on staged clinical-trial data. It is not yet a two-workflow production-grade FDA intelligence module.

## Approved V1 Scope

### In scope for conceptual V1

- One FDA module.
- Two workflow families inside that FDA module.
  - `clinical-trial-results`
  - `regulatory-pathway-mapping`
- One FDA application boundary for both workflows.
- One FDA kernel store as the authoritative FDA state store.
- One staged source adapter layer for both workflows.
- One strict provenance chain.
- One draft-versus-verified policy.
- Explicit handling of ambiguity, contradiction, and unresolved evidence.
- Pathway stages and required documents represented as FDA domain state, not as loose UI annotations.
- Task creation treated as an external dependency invoked by the FDA application layer.

### Excluded from V1

- Live FDA source ingestion.
- Live registry ingestion.
- Automated external document crawling.
- Cross-department platform generalization.
- UI redesign.
- Multi-agent orchestration.
- Generic orchestrator architecture.
- Full reviewer workflow tooling beyond explicit verification records.
- Trial-site, investigator, biomarker, mechanism, or competitor-network modeling unless the evaluation set proves they are required.
- Any production-readiness claim.

### Conceptual V1 vs first implementation slice vs deferred work

Conceptual V1:

- includes both workflow families
- defines the common FDA boundary, provenance rules, conflict rules, and state ownership rules for both

First implementation slice:

- implements the FDA application boundary
- migrates Clinical Trial Results Intelligence onto that boundary first
- adds the minimum domain and storage shapes necessary so Regulatory Pathway Mapping can exist architecturally without being silently removed
- may keep Regulatory Pathway Mapping adapter-based and staged in slice 1

Deferred work:

- deeper Regulatory Pathway Mapping reasoning
- live source connectivity
- richer trial-level modeling if triggered by evaluation failures
- any cross-department platform extraction

## Two-Workflow Structure In V1

### 1. Clinical Trial Results Intelligence

- Purpose
  - transform source material about study outcomes into normalized records, findings, open questions, and strategic implications
- Primary outputs
  - outcome-oriented findings
  - confidence and ambiguity markers
  - evidence-backed reasons for classification
- Current code reality
  - partially prototyped in `services/fda/fda-workflow-service.ts` and `services/fda/fda-intelligence-kernel.ts`

### 2. Regulatory Pathway Mapping

- Purpose
  - map program pathway stage, expected regulatory route, required documents, milestone dependencies, and unresolved regulatory blockers
- Primary outputs
  - pathway stage record
  - required-document checklist with evidence basis
  - regulatory open questions and blockers
- Current code reality
  - not materially implemented yet in the repo

### Coexistence policy

- Both workflows live inside one FDA module.
- Both workflows use the same provenance hierarchy, verification rules, and conflict model.
- Both workflows write into the same FDA kernel store, but into different state families.
- Clinical Trial Results Intelligence and Regulatory Pathway Mapping may share canonical Program, Sponsor, Asset, and Indication identity.
- Pathway mapping is not subordinate to trial results. It is a separate V1 workflow family with its own outputs and evidence needs.

### Implementation depth policy

- Slice 1 should implement Clinical Trial Results Intelligence more deeply because the repo already contains staged derivation code there.
- Slice 1 should keep Regulatory Pathway Mapping present in the architecture and data model, but lighter in operational depth.
- Lighter does not mean removed. It means staged adapter inputs, narrower reasoning, and stricter non-goals in the first slice.

## Reduced And Prioritized Entity Map

### Essential now

- Program
  - Canonical object for sponsor + asset + indication.
  - Shared anchor for both workflow families.
- Sponsor
- Asset
- Indication
- RawSource
- EvidenceFragment
- NormalizedRecord
- Finding
- OpenQuestion
- PathwayStage
  - Required because Regulatory Pathway Mapping is in conceptual V1.
- RequiredDocument
  - Required because pathway completeness cannot be represented honestly without it.
- VerificationDecision
  - Required because draft-versus-verified promotion must be explicit, not implicit.

### Useful soon

- Trial
  - Promote when the explicit Trial promotion trigger defined below is met.
- Endpoint
  - Promote when the explicit Endpoint promotion trigger defined below is met.
- RegulatoryArtifact
  - Promote when specific FDA letters, designation documents, or filing artifacts must be represented separately from general raw sources.
- ConflictSet
  - Slice 1 choice is locked: ConflictSet remains a structured relation, not a first-class persisted entity.
  - Conflict metadata must be persisted on the affected finding or pathway-stage conclusion together with linked source, evidence, and normalized-record IDs.

### Later

- ComparatorArm
- PatientSubgroup
- Biomarker
- InvestigatorOrSite
- RegulatoryMeeting
- CompetitiveTheme
- MechanismOfAction

### Premature

- MemoryEntry as a core domain entity
  - Projection only.
- FollowUpTaskSuggestion as canonical truth
  - Application output only.
- StrategicImplication as canonical truth
  - Derived read-model only.
- Generic PlatformWorkflow
  - Premature because this repo is still FDA-specific.
- Multi-agent coordination entities
  - Out of scope.

### Trial-level modeling policy

If Trial is deferred or only partially modeled, what is preserved is:

- program-level identity
- source-level evidence
- outcome classification at the program surface
- pathway stage and required-document tracking at the program surface

What is lost when Trial is not first-class:

- explicit separation of multiple studies under one program
- endpoint-by-endpoint adjudication
- precise handling of trial-specific contradictions when one asset has several active studies

Trial promotion trigger is met immediately for the next slice if any one of the following occurs in slice-1 evaluation:

- 2 or more evaluation cases fail because two distinct studies under one program are merged into one conclusion path
- 1 or more would-be verified conclusions cannot be represented truthfully without a study-level identifier
- more than 10% of multi-source cases require distinguishing parallel or sequential studies to avoid wrong-program evidence mixing

Endpoint promotion trigger is met immediately for the next slice if any one of the following occurs in slice-1 evaluation:

- 2 or more evaluation cases fail because primary versus secondary endpoint distinction changes outcome classification, pathway classification, or reason extraction
- 1 or more would-be verified conclusions depends on endpoint-level contradiction that cannot be represented at program level
- more than 10% of disputed or unresolved cases require endpoint-specific evidence to avoid false verification

## Target Service Contracts

The current FDA entry path through `services/platform/orchestrator-service.ts` is not the target architecture. The major services below define the v3 boundary.

### 1. FDA Application Service

Target file: `services/fda/fda-application-service.ts`

- Responsibility
  - sole entry point for FDA workspace commands and queries
  - routes workflow requests to the correct FDA workflow service
  - assembles read models
  - coordinates persistence and task gateway calls
- Inputs
  - `RunClinicalTrialResultsCommand`
  - `RunRegulatoryPathwayMappingCommand`
  - `SaveFindingCommand`
  - `CreateFollowUpTaskCommand`
  - `GetFdaWorkspaceStateQuery`
- Outputs
  - `FdaWorkspaceState`
  - workflow run results and warnings
- Owned state
  - request-scoped coordination only
- Forbidden state mutations
  - must not mutate store internals directly
  - must not mutate canonical IDs
  - must not mutate conflict or verification logic
- Canonical ID responsibility
  - none
- Upsert responsibility
  - none directly; delegates to the FDA kernel store and task gateway
- Entity resolution responsibility
  - none
- Conflict detection responsibility
  - none; only surfaces domain results

### 2. Clinical Trial Results Workflow Service

Target boundary replacing the current narrow role of `services/fda/fda-workflow-service.ts`

- Responsibility
  - execute the Clinical Trial Results Intelligence workflow over staged raw sources
- Inputs
  - staged raw trial-result sources
  - existing verified FDA state when needed for continuity
- Outputs
  - normalized trial-result records
  - draft findings
  - open questions
  - pathway-relevant implications when directly supported
- Owned state
  - none persisted
- Forbidden state mutations
  - must not write storage
  - must not create tasks
  - must not rewrite verification history
- Canonical ID responsibility
  - assign canonical IDs through domain normalization
- Upsert responsibility
  - none
- Entity resolution responsibility
  - yes, for sponsor, asset, indication, and program identity within its evidence set
- Conflict detection responsibility
  - yes, for conflicting trial-result evidence and outcome disputes

### 3. Regulatory Pathway Mapping Service

Target file: `services/fda/fda-regulatory-pathway-service.ts`

- Responsibility
  - derive pathway stage, required documents, milestones, blockers, and regulatory open questions
- Inputs
  - staged regulatory raw sources
  - relevant normalized records and verified program state
- Outputs
  - `PathwayStage` records
  - `RequiredDocument` records
  - pathway-specific findings
  - pathway-specific open questions
- Owned state
  - none persisted
- Forbidden state mutations
  - must not write storage directly
  - must not create tasks directly
  - must not upgrade findings to verified without verification rules
- Canonical ID responsibility
  - assign canonical IDs for pathway-stage and required-document records through FDA domain rules
- Upsert responsibility
  - none
- Entity resolution responsibility
  - yes, for mapping pathway outputs to canonical program IDs
- Conflict detection responsibility
  - yes, for contradictory pathway claims, missing requirements, and inconsistent document expectations

### 4. FDA Source Adapter Layer

Target files:

- `services/fda/clinical-results-source-port.ts`
- `services/fda/regulatory-pathway-source-port.ts`

- Responsibility
  - return raw staged source documents for each workflow family
- Inputs
  - workflow-specific run commands
- Outputs
  - raw source collections
- Owned state
  - adapter configuration only
- Forbidden state mutations
  - no store writes
  - no finding creation
  - no program mutation
- Canonical ID responsibility
  - only raw source IDs if supplied by fixtures
- Upsert responsibility
  - none
- Entity resolution responsibility
  - none
- Conflict detection responsibility
  - none

### 5. FDA Kernel Store

Current persistence reality: `services/fda/fda-kernel-repository.ts`

- Responsibility
  - authoritative persistence for FDA kernel state
- Inputs
  - already-derived write models for raw sources, evidence, normalized records, findings, pathway state, open questions, and verification records
- Outputs
  - FDA kernel snapshots and query results
- Owned state
  - workflow requests and run log
  - raw sources
  - evidence fragments
  - normalized records
  - findings
  - open questions
  - pathway stages
  - required documents
  - verification decisions
  - canonical program index
- Forbidden state mutations
  - must not invent IDs
  - must not resolve entities
  - must not adjudicate conflicts
  - must not create tasks
- Canonical ID responsibility
  - none
- Upsert responsibility
  - yes, authoritative for FDA state only
- Entity resolution responsibility
  - none
- Conflict detection responsibility
  - none; persists explicit conflict statuses only

### 6. Task Gateway

Current file: `services/tasks/tasks-service.ts`

- Responsibility
  - create and list follow-up tasks linked to FDA records when explicitly requested
- Inputs
  - `CreateFollowUpTaskCommand`
- Outputs
  - `Task`
  - task list
- Owned state
  - task store only
- Forbidden state mutations
  - must not mutate FDA kernel truth
  - must not mutate verification records
  - must not mutate pathway stages or required documents
- Canonical ID responsibility
  - task IDs only
- Upsert responsibility
  - yes, for tasks only
- Entity resolution responsibility
  - none
- Conflict detection responsibility
  - none

## State Ownership Map

### Authoritative stores

- Workflow requests
  - authoritative layer: FDA kernel store run log
  - read-only projection: workspace
- Raw sources
  - authoritative layer: FDA kernel store
  - read-only projection: workspace read model
- Extracted evidence
  - authoritative layer: FDA kernel store
  - read-only projection: workflow summaries and reasoning views
- Normalized records
  - authoritative layer: FDA kernel store
  - read-only projection: workflow outputs and review views
- Findings
  - authoritative layer: FDA kernel store
  - read-only projection: workspace panels and strategic summary
- Open questions
  - authoritative layer: FDA kernel store
  - read-only projection: workspace and review views
- Pathway stages
  - authoritative layer: FDA kernel store
  - read-only projection: pathway mapping view model
- Required documents
  - authoritative layer: FDA kernel store
  - read-only projection: pathway completeness view model
- Tasks
  - authoritative layer: task gateway store
  - read-only projection: FDA workspace task section
- Verification records
  - authoritative layer: FDA kernel store
  - read-only projection: review metadata in workspace state

### Layer behavior rules

Presentation layer:

- owns loading state, local UI messages, and transient selections only
- forbidden from mutating any authoritative FDA or task state directly

FDA application layer:

- owns sequencing and read-model assembly
- not authoritative for persisted truth

FDA workflow services:

- own derivation and conflict-detection rules
- not authoritative for persisted state

FDA kernel store:

- authoritative for FDA truth state
- not allowed to perform derivation or adjudication

Task gateway:

- authoritative for task state only

## Provenance Hierarchy

The hierarchy is strict. Higher layers can cite lower layers, but lower layers must never be overwritten by higher layers.

### RawSource

- immutable received document or staged fixture
- carries source authority and capture metadata

### EvidenceFragment

- exact excerpt or atomic extracted fact from one RawSource
- always points to exactly one RawSource

### NormalizedRecord

- minimally interpreted structured statement derived from one or more EvidenceFragments
- may express uncertainty or missing fields
- must not include strategic judgment

### InterpretedFinding

- reasoned claim derived from NormalizedRecords
- can be outcome-oriented or pathway-oriented
- always starts as draft

### StrategicImplication

- user-facing synthesis derived from findings and open questions
- never canonical truth
- never used as evidence for verification

### OpenQuestion

- explicit unresolved gap, contradiction, or missing proof item
- can block verification

### VerificationDecision

- explicit record of whether a finding or pathway conclusion was promoted, rejected, or kept draft
- must capture decision timestamp, basis, authority context, and target record IDs

### VerificationDecision minimum schema for V1

Required fields:

- `id`
- `targetType`
  - allowed values in V1: `finding` or `pathway-stage`
- `targetId`
- `decision`
  - allowed values in V1: `verified`, `rejected`, or `remains-draft`
- `decidedAt`
- `decisionMode`
  - allowed values in V1: `rule-based` or `human-review`
- `authorityBasis`
  - allowed values in V1: `fda`, `registry`, `sponsor`, `secondary`, or `mixed`
- `basisSummary`
  - short explicit statement of why the decision was made
- `evidenceFragmentIds`
- `normalizedRecordIds`

Optional fields:

- `requiredDocumentIds`
  - allowed only when the target is `pathway-stage`
- `conflictRecordIds`
  - references to related conflicting findings or pathway conclusions
- `reviewerLabel`
  - free-text reviewer or actor label when available
- `supersedesDecisionId`
- `notes`

Authority and basis that must be captured:

- the highest authority level relied on for the decision
- whether contradictory lower- or equal-authority evidence existed at decision time
- the exact evidence and normalized records that carried the decision
- a basis summary that distinguishes factual verification from interpretive acceptance

Target objects allowed in V1:

- `Finding`
- `PathwayStage`

Intentionally not modeled yet:

- multi-step approval workflows
- reviewer identity and permission model beyond optional free-text labeling
- field-level verification inside one finding or one pathway-stage conclusion
- partial verification states beyond `verified`, `rejected`, or `remains-draft`
- version-history branching beyond simple supersession

### Source authority ordering

For factual adjudication only:

1. FDA or equivalent regulatory source
2. Trial registry source
3. Sponsor primary statement or press release
4. Secondary commentary

Lower-authority sources remain preserved as evidence. They are not deleted when overruled.

## Ambiguity And Conflict Model

### ConflictSet policy for slice 1

ConflictSet is locked as a structured relation only in slice 1.

- It is not a first-class persisted top-level entity in slice 1.
- Conflict information must be stored on the affected finding or pathway-stage conclusion as:
  - conflict status
  - linked conflicting source IDs
  - linked evidence fragment IDs
  - linked normalized record IDs
  - optional linked conflicting target IDs

Why this is correct for V1:

- V1 needs explicit conflict blocking and traceability more than it needs standalone conflict analytics.
- A structured relation keeps the schema smaller while still enforcing draft-vs-verified rules.
- It avoids introducing a new top-level entity before conflict density and query patterns justify it.

Tradeoff:

- standalone conflict querying, aggregation, and history analysis will be weaker in slice 1
- if conflicts become dense enough to require independent review workflows or analytics, ConflictSet must be promoted later

### Conflicting sources

- preserve each raw source separately
- preserve each evidence fragment separately
- generate separate normalized records when claims differ materially
- create an explicit conflict status on the affected finding or pathway conclusion
- block verified promotion until resolved by higher-authority evidence or an explicit verification decision

### Sponsor PR vs registry or FDA mismatch

- sponsor PR remains evidence of sponsor framing
- registry or FDA evidence controls verified factual state when a direct mismatch exists
- the mismatch creates either a disputed finding or an open question depending on materiality
- no sponsor-only verified promotion when higher-authority contradiction exists

### Incomplete evidence

- create partial evidence fragments
- allow normalized records with missing decisive fields
- create explicit open questions
- block verified promotion

### Weak inference

- mark the finding or pathway conclusion as weak-derived
- allow visibility in the read model
- prohibit verified promotion

### Disputed interpretation

- preserve stable facts
- represent competing interpretations without flattening them into one certain conclusion
- keep the finding draft or disputed until a verification decision resolves it

### Unresolved outcome

- keep the outcome unresolved when the evidence does not justify positive, mixed, or negative
- do not coerce to a nearest category for UI convenience
- attach an open question and block verified promotion

### Insufficient evidence for reason extraction

- if a conclusion cannot produce evidence-backed reasons, it may not be promoted
- the system must emit an explicit insufficiency marker instead of fabricated rationale
- strategic implication may still exist, but it must remain clearly downstream of unresolved evidence

## Draft Vs Verified Promotion Rules

Everything starts as draft.

### Promotion target types

- Findings may be promoted to verified.
- Pathway-stage conclusions may be promoted to verified.
- Strategic implications and open questions may never be promoted to verified.

### Draft retention rules

A finding or pathway conclusion must remain draft if any of the following is true:

- no raw source anchor exists
- no evidence fragment exists
- no normalized record path exists from evidence to conclusion
- decisive fields are missing
- the inference is marked weak-derived
- an unresolved higher-authority conflict exists
- the conclusion is disputed
- the outcome or pathway stage is unresolved
- reason extraction is insufficient or ungrounded

### Verified promotion rules

A finding or pathway conclusion may be promoted to verified only if all of the following are true:

- every decisive statement is traceable to raw source IDs
- decisive evidence fragments are explicit
- normalized records contain the required fields for that conclusion type
- no unresolved higher-authority contradiction remains
- reason extraction is specific, evidence-grounded, and complete enough to justify the conclusion
- a VerificationDecision record exists with timestamp, basis, authority level, and target IDs

### Additional pathway rules

A pathway-stage conclusion may not be verified unless:

- the stage claim is backed by explicit evidence
- required-document expectations are explicit
- any missing required document is either resolved or recorded as an open question

## Concrete Evaluation Plan

The evaluation set must cover both workflow families, even if the first implementation slice emphasizes one more heavily.

### Minimum case set

- 12 Clinical Trial Results Intelligence cases with clean single-source outcomes
- 8 Clinical Trial Results Intelligence multi-source agreement cases
- 6 conflicting-source trial-result cases
- 6 sponsor PR vs registry or FDA mismatch cases
- 6 Regulatory Pathway Mapping cases with clean staged progression
- 4 Regulatory Pathway Mapping cases with missing or contradictory required-document evidence
- 4 weak-inference or disputed-interpretation cases spanning either workflow
- 4 unresolved cases where the honest answer must stay unresolved

Minimum total: 46 cases.

### Required edge case types

- same asset across multiple indications
- same sponsor with multiple assets active simultaneously
- phase ambiguity across sources
- promotional sponsor wording without decisive factual support
- corrected or superseded source after an earlier statement
- duplicate and near-duplicate sources
- missing dates
- missing outcome
- conflicting pathway stage claims
- missing required document for a claimed stage
- pathway implication inferred only indirectly from trial results

### Required ambiguity cases

- conflicting factual claims
- conflicting interpretations over the same facts
- partial evidence with missing decisive fields
- weak inference from indirect signals
- unresolved outcome
- insufficient evidence for reason extraction

### Required conflicting-source cases

- sponsor PR optimistic, registry neutral or negative
- sponsor PR stage claim ahead of regulatory evidence
- different sources assigning different phases or statuses to the same program
- pathway document requirement claimed by one source but absent in higher-authority evidence

### Success criteria for outcome classification

- no clean case assigned to the wrong canonical program
- no unresolved contradiction promoted to verified
- ambiguous cases stay draft or disputed when the gold set requires it
- no sponsor-only overrule of higher-authority evidence

### Success criteria for reason extraction

- every promoted finding cites decisive evidence fragments
- reasons do not merge evidence from different programs or different trials when that distinction matters
- conflict cases include contradictory evidence explicitly
- insufficient evidence yields open questions, not invented rationale

### Success criteria for provenance quality

- every promoted conclusion traces to normalized records
- every normalized record traces to evidence fragments
- every evidence fragment traces to raw sources
- every verification decision cites its target records and authority basis

### Expansion gate

The architecture must not expand beyond slice 1 if any of the following remains true in evaluation:

- wrong canonical program assignment in clean cases
- verified promotion in unresolved conflict cases
- repeated reason extraction without sufficient evidence
- broken provenance chains
- pathway-stage conclusions verified without required-document support

## Controlled Migration Plan

### Migration slice 1

- establish one FDA application boundary for both workflow families
- stop the workspace from directly calling `services/platform/orchestrator-service.ts`, repository wrappers, and `services/tasks/tasks-service.ts`
- migrate Clinical Trial Results Intelligence onto the FDA application boundary first
- add the minimum canonical state shape for:
  - raw sources
  - evidence fragments
  - normalized records
  - findings
  - open questions
  - pathway stages
  - required documents
  - verification decisions
- keep Regulatory Pathway Mapping adapter-based and staged in slice 1
- Regulatory Pathway Mapping must be structurally present in slice 1 as:
  - a workflow command routed through the FDA application service
  - a dedicated staged source port
  - a dedicated workflow service boundary
  - persisted FDA state families for pathway stages, required documents, open questions, and verification decisions
- Regulatory Pathway Mapping must be operationally present in slice 1 as:
  - runnable against staged fixtures
  - able to emit draft pathway-stage conclusions per program
  - able to emit required-document records and pathway open questions
  - able to persist draft pathway state into the FDA kernel store
- What remains staged in slice 1:
  - regulatory raw sources
  - pathway templates
  - required-document expectation rules
- What is intentionally shallow in slice 1:
  - no live regulatory ingestion
  - no deep regulatory artifact graph
  - no complex route branching beyond staged rule templates
  - no independent reviewer workflow beyond VerificationDecision records
- What is explicitly deferred:
  - richer pathway route reasoning
  - document-level adjudication beyond staged requirements
  - live regulatory source connectivity
  - milestone forecasting and broader regulatory artifact modeling
- keep current UI surface largely intact, but stop direct data coordination from the component layer

### Migration slice 2

- deepen Regulatory Pathway Mapping behavior behind the already-established FDA boundary
- add richer pathway reasoning and document-completeness evaluation
- tighten verification decision handling across both workflows
- reduce or remove the nominal platform repository layer if it is still only FDA pass-through behavior

### What remains adapter-based

- staged source loading for both workflows in early slices
- task creation as an external gateway

### What remains mocked

- raw source data for both workflow families until live source decisions are explicitly approved
- any regulatory document corpus not yet represented in staged fixtures

### Current UI behavior that must stop

- direct repository reads from the workspace
- direct task-store reads from the workspace
- direct save hooks from the workspace into platform-named services
- using the client component as the application coordinator

### Backward-compatibility assumptions still allowed

- browser-local persistence remains acceptable during migration
- the current `fdaKernel` storage key may remain temporarily while the schema evolves
- existing clinical-results UI panels may remain while their data source is moved behind the FDA application boundary

## File And Naming Consistency Corrections

- The current artifact is `docs/fda-architecture-correction-pass.md`.
- The current workspace file is `components/departments/fda/fda-workspace.tsx`.
- The current orchestration file is `services/platform/orchestrator-service.ts`.
- The current implemented workflow entry file is `services/fda/fda-workflow-service.ts`.
- The current derivation kernel file is `services/fda/fda-intelligence-kernel.ts`.
- The current persistence file is `services/fda/fda-kernel-repository.ts`.
- The current platform repository wrappers are:
  - `services/platform/findings-repository.ts`
  - `services/platform/sources-repository.ts`
  - `services/platform/memory-repository.ts`
  - `services/platform/runs-repository.ts`
- The current task store is `services/tasks/tasks-service.ts`.
- The current storage keys are defined in `lib/constants.ts`.
- Target files named in this document are proposed architectural boundaries, not claims that those files already exist.

## Remaining Unresolved Decisions After v3

1. Exact persisted schema evolution inside `fdaKernel`
   - the needed state families are now explicit, but the migration shape is still undecided

2. Exact staged fixture design for Regulatory Pathway Mapping
   - the workflow is in conceptual V1, but its staged source set is not yet designed in detail

## Approval Standard

This correction is ready to approve only if the following discipline is accepted:

- conceptual V1 contains both FDA workflow families
- migration sequencing does not silently redefine product scope
- one FDA application boundary serves both workflows
- provenance is explicit
- ambiguity is explicit
- draft is default and verified is rule-based
- the current repo is described honestly as a staged-data prototype, not as a production-ready FDA system