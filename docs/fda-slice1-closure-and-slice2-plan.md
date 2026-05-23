# FDA Slice 1 Closure And Slice 2 Planning

## FDA Slice 1 Closure Record

### 1. What slice 1 genuinely achieves

- One real FDA application boundary for workspace commands and reads.
- Two approved V1 workflow families are present in one FDA module:
  - Clinical Trial Results Intelligence
  - Regulatory Pathway Mapping
- Clinical Trial Results Intelligence persists a real slice-1 write model:
  - raw sources
  - evidence fragments
  - normalized records
  - findings
  - open questions
  - verification decisions
  - workflow runs
  - task links
- Regulatory Pathway Mapping is structurally real and persisted at slice-1 depth:
  - pathway stages
  - required documents
  - open questions
  - verification decisions
  - source-backed pathway state
- Promotion, rerun preservation, and task-link integrity are no longer naive and now depend on provenance and verification conditions.
- Read models and FDA-facing panels preserve ambiguity, weak inference, verification state, and source traceability more honestly than earlier slice-1 iterations.
- Staged source access is isolated behind explicit source-port surfaces, and both workflow families now have partially connector-neutral DTOs at the boundary.
- Critical trust rules have executable behavioral proof through focused fixture scripts.

### 2. What slice 1 explicitly does NOT achieve

- No live FDA ingestion.
- No live registry ingestion.
- No crawling, scraping, or generalized public-source connectivity.
- No production-grade extraction or reconciliation of messy source truth.
- No deep regulatory-pathway reasoning beyond the intentionally shallow slice-1 model.
- No mature reviewer workflow beyond explicit verification states and promotion rules.
- No claim that the FDA module is a production-ready FDA intelligence agent.
- No claim that staged fixtures represent real-world source messiness or source disagreement.

### 3. Caveats that are part of the definition of done

- Slice 1 is closed only on the condition that all source acquisition remains explicitly described as staged.
- Slice 1 is closed only on the condition that Regulatory Pathway Mapping remains explicitly described as structurally real but intentionally shallow.
- Slice 1 is closed only on the condition that verification states are treated as slice-1 review signals, not final regulatory conclusions.
- Slice 1 is closed only on the condition that promotion is not described as equivalent to truth, certainty, or final verification.
- Slice 1 is closed only on the condition that behavioral validation is described as targeted and meaningful, not exhaustive.
- Slice 1 is closed only on the condition that future slice-2 work preserves provenance and read-model honesty rather than trading them away for speed or surface area.

### 4. What was intentionally deferred

- Real/public-source adapters.
- Messier source-truth handling and disagreement reconciliation.
- Deeper regulatory-pathway usefulness beyond current staged depth.
- Broader behavioral validation coverage.
- Richer analyst review workflows.
- More generalized connector contracts beyond the current slice-1 DTO hardening.
- Any cross-department orchestration or generalized workflow platform work.

### 5. What should not be changed casually in later work

- The FDA application boundary as the active entry point.
- The persisted provenance chain from raw source to evidence fragment to normalized record to higher-level FDA state.
- The rule that promotion must be blocked when provenance or verification prerequisites are incomplete.
- The rule that reruns may downgrade previously promoted findings when the chain no longer resolves honestly.
- The rule that stale task links must not remain active when FDA support falls away.
- The requirement that ambiguity, weak inference, verification state, and source traceability remain visible in read models.
- The scope discipline that keeps the FDA module limited to the approved workflow families and current slice intent.

### 6. What would justify reopening slice 1

- Discovery that the FDA application boundary is no longer the effective active entry surface.
- Discovery that provenance or verification rules can be bypassed in ordinary clinical or pathway flows.
- Discovery that reruns corrupt persisted FDA state or keep stale links/findings active in a way that misrepresents support.
- Discovery that user-facing FDA outputs again flatten uncertainty or source-backed limits enough to create false confidence.
- Discovery of a regression that breaks one of the currently behaviorally proven trust rules.

## FDA Slice 2 Planning Scope

### 1. Slice-2 objective

Slice 2 should introduce controlled real/public-source adapter realism and better handling of messier evidence while preserving the provenance, honesty, and bounded-scope discipline established in slice 1. It should deepen usefulness only where doing so materially improves decision value and does not force a broad architectural reset.

### 2. What slice 2 should focus on first

- The first focus should be one controlled live/public-source adapter path behind the existing FDA source ports.
- The second focus should be messy-source truth handling for the clinical workflow before any broad expansion of workflow ambition.
- The third focus should be only the minimum pathway-depth improvements that materially improve decision usefulness without pretending full regulatory depth.

### 3. What slice 2 must not try to do all at once

- It must not try to add many source connectors simultaneously.
- It must not try to solve full regulatory intelligence in one phase.
- It must not mix live-ingestion work, deep review tooling, generalized orchestration, and UI expansion into one wave.
- It must not quietly loosen slice-1 provenance or honesty rules in order to move faster.

### 4. The first 3 recommended slice-2 planning workstreams

#### Workstream 1: Controlled live/public-source adapter introduction

- Why it matters
  - staged source boundaries are now ready enough that adapter realism is the next meaningful step
- What it unlocks
  - first contact with real source messiness without broad connector sprawl
- What risk it carries
  - source truth becomes noisier and can stress the current provenance and normalization assumptions
- What must be kept bounded
  - one narrow adapter path first, not a connector platform

#### Workstream 2: Clinical evidence-handling realism

- Why it matters
  - clinical results remain the most decision-critical workflow and the best place to learn from real-source ambiguity
- What it unlocks
  - stronger handling of disagreement, incomplete support, and source-authority tension
- What risk it carries
  - it can trigger accidental expansion into deep trial modeling or endpoint modeling too early
- What must be kept bounded
  - only the evidence-handling improvements needed to truthfully support the first live-source path

#### Workstream 3: Pathway usefulness increase at bounded depth

- Why it matters
  - pathway mapping is still the weakest workflow family and will otherwise remain asymmetrically shallow
- What it unlocks
  - more decision-useful pathway outputs without pretending full regulatory adjudication
- What risk it carries
  - it can easily become a large regulatory redesign if not constrained tightly
- What must be kept bounded
  - only depth that materially improves usefulness and remains explicitly source-backed and limited

### 5. What should remain explicitly out of scope for early slice 2

- Multiple live connectors at once.
- Full regulatory reasoning system expansion.
- Generalized platform/orchestrator extraction.
- Multi-agent behaviors.
- Broad UI redesign.
- Rich review workflow tooling beyond what is needed to preserve honesty with the first live-source path.

### 6. What preconditions from slice 1 must remain protected

- The FDA application boundary remains the active entry point.
- Provenance must remain explicit and queryable from user-facing conclusions back to raw sources.
- Promotion and rerun integrity rules must remain strict.
- Read models must continue to surface ambiguity, weak inference, verification state, and source-backed limits honestly.
- Pathway outputs must remain explicitly limited rather than overstated.
- Slice-2 planning must not redefine slice-1 caveats away or retroactively over-claim slice-1 maturity.