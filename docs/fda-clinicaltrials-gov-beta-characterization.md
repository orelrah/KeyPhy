# ClinicalTrials.gov Beta Characterization

## Scope

This artifact characterizes the current live ClinicalTrials.gov beta path exactly as implemented today.

It describes one narrow live study-detail path behind the existing FDA clinical source port.

It does not describe a broad live clinical-results intelligence capability.

## A. What This Beta Genuinely Proves

- The FDA clinical workflow can ingest one real public-source study-detail record from the official ClinicalTrials.gov API v2 path for one exact configured NCT ID.
- The live source can pass through the existing clinical source port and downstream FDA provenance chain without bypassing slice-1 write-model structure.
- The live path preserves source-backed traceability fields that matter for honesty at this depth:
  - source mode
  - source authority
  - source URL
  - source-linked raw-source and normalized-record relationships
- The current beta path keeps the live record explicitly non-final:
  - outcome is forced to `pending`
  - verification remains non-final
  - registry facts are preserved without claiming directional efficacy interpretation
- Thin records that are missing essential mapping inputs are refused rather than normalized into trusted FDA state.

## B. What This Beta Does Not Prove

- It does not prove broad live clinical-results intelligence.
- It does not prove robust real-source outcome adjudication.
- It does not prove that ClinicalTrials.gov registry fields are sufficient to infer positive, mixed, or negative clinical direction.
- It does not prove mature handling of messy public-source ambiguity across many study shapes.
- It does not prove support for arbitrary NCT IDs, search-driven intake, or a reusable live-connector framework.
- It does not prove production-grade resilience, retry behavior, caching strategy, rate-limit handling, or source-availability tolerance.
- It does not prove that the current mapping is appropriate for combination studies, multi-arm studies, non-drug studies, or studies whose useful identity fields do not align with the current mapper assumptions.

## C. What Assumptions The Current Mapping Depends On

- The live path fetches exactly one configured study-detail record from `/api/v2/studies/{nctId}`.
- The study has a usable title in either `briefTitle` or `officialTitle`.
- The study has a sponsor-like identity in `identificationModule.organization.fullName`, and that value is acceptable as the current `company` field for the FDA clinical slice.
- The study has at least one condition, and the first condition is acceptable as the current `indication` field.
- The study has at least one intervention with `type === "DRUG"`, and the first such intervention name is acceptable as the current `drug` field.
- The study has a usable narrative summary in either `briefSummary` or `detailedDescription`.
- The first phase value in `designModule.phases` is sufficient for the current phase mapping.
- If the phase label is not one of the explicitly mapped values, treating it as `Unknown` is acceptable for this beta.
- A study-level registry record can be preserved honestly without endpoint-level or result-table extraction.
- `hasResults` and registry status can be surfaced as context without being treated as efficacy adjudication.

## D. What Study Records Would Likely Break Or Weaken This Path

### Likely break cases

- Records with no title in either supported title field.
- Records with no sponsor full name in the expected organization field.
- Records with no condition entries.
- Records with no `DRUG` intervention entry.
- Records with no usable summary in either supported summary field.

### Likely weaken cases

- Combination studies where the first `DRUG` intervention is not the best single program identity.
- Multi-condition studies where the first condition is not the most decision-useful indication label.
- Studies whose sponsor field reflects trial sponsorship rather than the program owner the product team would want to model.
- Studies with unusual or more granular phase labels that collapse to `Unknown` under the current mapper.
- Studies with posted results whose registry facts are real but still insufficient for honest directional outcome classification.
- Studies where the most important evidence lives in result modules or endpoint tables rather than in the high-level protocol description used here.
- Non-drug or device-heavy studies that do not fit the current `first DRUG intervention` assumption.

## E. Current Missing/Thin-Field Handling Boundary

- The mapper currently refuses to produce a payload if any of these are missing:
  - title
  - sponsor full name
  - first condition
  - first `DRUG` intervention name
  - summary
- The fetch wrapper currently treats a refused mapping as an empty payload set rather than fabricating a partial FDA clinical record.
- The current beta does not attempt fallback heuristics beyond the explicitly coded field fallbacks:
  - `briefTitle` then `officialTitle`
  - `briefSummary` then `detailedDescription`
  - ordered date preference for announced-at selection

## F. Stability Verdict For This First Live Path

- This beta is stable enough to keep as the first live/public-source path.
- The reason it is stable enough is not breadth or maturity; it is boundedness and honesty.
- It should be kept only with its current characterization:
  - one exact live study-detail path
  - conservative mapping
  - pending/non-final interpretation
  - explicit refusal of thin records
- It should not yet be described as a mature live-source clinical workflow.
- It should not be broadened until the team is ready to deliberately address record-shape variability, identity ambiguity, and real-source outcome adjudication.