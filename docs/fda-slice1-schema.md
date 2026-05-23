# FDA Slice 1 Schema

This document locks the minimum persisted FDA schema for slice 1 only.

## Scope

- One FDA module
- Two workflow families
- Deeper implementation for Clinical Trial Results Intelligence
- Shallow but real implementation for Regulatory Pathway Mapping
- No live ingestion
- No generalized orchestration

## Canonical Program Identity

Purpose: stable program key shared by every persisted FDA object.

Required fields:
- `id`
- `company`
- `drug`
- `indication`
- `sourceIds`
- `workflowIds`
- `lastUpdatedAt`

Optional fields:
- `currentPhase`
- `latestOutcome`
- `latestSignal`
- `latestStatus`

Relation keys:
- referenced by `programId` from every other FDA slice-1 entity

May evolve later:
- aliases
- sponsor hierarchy
- program lineage across reformulations or label expansions

Must remain stable now:
- `id`
- `company`
- `drug`
- `indication`

## Raw Source

Purpose: the persisted source root for every source-backed FDA object.

Required fields:
- `id`
- `workflowId`
- `programId`
- `sourceMode`
- `sourceCategory`
- `title`
- `sourceAuthority`
- `company`
- `drug`
- `indication`
- `tags`
- `capturedAt`

Optional fields:
- `announcedAt`
- `url`
- `summary`
- `pinnedAt`

Relation keys:
- referenced by `rawSourceId` from `EvidenceFragment`

May evolve later:
- live connector metadata
- document hashes
- richer source locators

Must remain stable now:
- `id`
- `workflowId`
- `programId`
- `sourceAuthority`
- `title`

## Evidence Fragment

Purpose: the minimum persisted evidence unit extracted from a raw source.

Required fields:
- `id`
- `workflowId`
- `programId`
- `rawSourceId`
- `kind`
- `excerpt`
- `sourceTitle`
- `sourceAuthority`

Optional fields:
- `sourceUrl`
- `sourceDate`
- `locator`

Relation keys:
- belongs to one `RawSource`
- referenced by `evidenceFragmentIds` from `NormalizedRecord`, `PathwayStage`, `RequiredDocument`, and `VerificationDecision`

May evolve later:
- page offsets
- quote spans
- table cell provenance

Must remain stable now:
- `rawSourceId`
- `excerpt`

## Normalized Record

Purpose: stable normalized interpretation layer between evidence and higher-level FDA outputs.

Required fields:
- `id`
- `workflowId`
- `programId`
- `type`
- `title`
- `summary`
- `evidenceFragmentIds`
- `rawSourceIds`
- `tags`

Optional fields:
- `phase`
- `outcome`
- `signal`
- `confidence`
- `announcedAt`
- `stageTitle`
- `stageStatus`

Relation keys:
- points to one or more `EvidenceFragment` objects
- referenced by `normalizedRecordIds` from `Finding`, `OpenQuestion`, `PathwayStage`, `RequiredDocument`, and `VerificationDecision`

May evolve later:
- endpoint statistics
- subgroup structure
- meeting-type metadata

Must remain stable now:
- `id`
- `type`
- `programId`
- `evidenceFragmentIds`

## Finding

Purpose: persisted clinical claim layer with explicit promotion state.

Required fields:
- `id`
- `workflowId`
- `programId`
- `normalizedRecordIds`
- `title`
- `claim`
- `relevance`
- `status`
- `ambiguityNotes`
- `createdAt`

Optional fields:
- `signal`
- `confidence`
- `weakInferenceNote`
- `promotedAt`

Relation keys:
- points to `NormalizedRecord`
- targeted by `VerificationDecision`
- may be referenced by `TaskLinkReference`

May evolve later:
- reviewer state
- merge history
- richer claim taxonomy

Must remain stable now:
- `status`
- `normalizedRecordIds`
- `ambiguityNotes`

## Open Question

Purpose: explicit unresolved work that should not be flattened into false certainty.

Required fields:
- `id`
- `workflowId`
- `programId`
- `normalizedRecordIds`
- `question`
- `status`
- `createdAt`

Optional fields:
- `pathwayStageId`
- `requiredDocumentId`

Relation keys:
- points to `NormalizedRecord`
- may attach to `PathwayStage` or `RequiredDocument`

May evolve later:
- assignee
- resolution tracking
- due dates

Must remain stable now:
- `question`
- `status`

## Pathway Stage

Purpose: persisted staged regulatory step that remains source-backed.

Required fields:
- `id`
- `workflowId`
- `programId`
- `title`
- `status`
- `summary`
- `normalizedRecordIds`
- `evidenceFragmentIds`
- `sourceIds`

Optional fields:
- none in slice 1

Relation keys:
- points to `NormalizedRecord`, `EvidenceFragment`, and `RawSource`
- may be targeted by `VerificationDecision`

May evolve later:
- sequence ordering
- meeting outcomes
- submission milestones

Must remain stable now:
- `title`
- `status`
- `sourceIds`

## Required Document

Purpose: persisted, source-backed document expectation attached to a pathway stage.

Required fields:
- `id`
- `workflowId`
- `programId`
- `name`
- `status`
- `summary`
- `normalizedRecordIds`
- `evidenceFragmentIds`
- `sourceIds`

Optional fields:
- `pathwayStageId`

Relation keys:
- points to `NormalizedRecord`, `EvidenceFragment`, and `RawSource`
- may be targeted by `VerificationDecision`

May evolve later:
- submission ownership
- document completeness
- version history

Must remain stable now:
- `name`
- `status`
- `sourceIds`

## Verification Decision

Purpose: explicit compatibility layer for deciding whether a finding, stage, or document is supported, needs review, or remains inconclusive.

Required fields:
- `id`
- `workflowId`
- `programId`
- `targetType`
- `targetId`
- `status`
- `rationale`
- `normalizedRecordIds`
- `evidenceFragmentIds`
- `decidedAt`

Optional fields:
- none in slice 1

Relation keys:
- targets `Finding`, `PathwayStage`, or `RequiredDocument`
- points back to `NormalizedRecord` and `EvidenceFragment`

May evolve later:
- reviewer identity
- approval chain
- confidence scoring

Must remain stable now:
- `targetType`
- `targetId`
- `status`

## Workflow Run

Purpose: persisted audit trail for FDA workflow execution.

Required fields:
- `id`
- `workflowId`
- `sourceMode`
- `status`
- `startedAt`
- `sourceIds`
- `normalizedRecordIds`
- `warningMessages`
- `summaryTitle`

Optional fields:
- `completedAt`

Relation keys:
- references produced `RawSource` and `NormalizedRecord` ids

May evolve later:
- duration metrics
- operator identity
- input parameter snapshots

Must remain stable now:
- `workflowId`
- `sourceIds`
- `normalizedRecordIds`

## Task Link Reference

Purpose: explicit persisted bridge from FDA entities to task records when the task gateway is used.

Required fields:
- `id`
- `taskId`
- `workflowId`
- `programId`
- `normalizedRecordIds`
- `createdAt`

Optional fields:
- `sourceId`
- `findingId`

Relation keys:
- points to task ids in the task store
- optionally points to `RawSource` and `Finding`

May evolve later:
- task resolution feedback
- many-to-many linkage

Must remain stable now:
- `taskId`
- `workflowId`
- `normalizedRecordIds`