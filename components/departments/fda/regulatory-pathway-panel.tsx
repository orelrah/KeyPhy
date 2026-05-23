import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { FdaRegulatoryPathwayView } from "@/types/fda";

interface RegulatoryPathwayPanelProps {
  pathways: FdaRegulatoryPathwayView[];
}

export function RegulatoryPathwayPanel({ pathways }: RegulatoryPathwayPanelProps) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-white/60 px-7 py-6">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--text-muted)]">Regulatory pathway mapping</p>
        <h2 className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">Structurally real, intentionally shallow.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--text-soft)]">
          This pathway map is source-backed and persisted, but still staged and intentionally limited. Verification states here should be read as slice-1 review signals, not final regulatory conclusions.
        </p>
      </div>
      {pathways.length === 0 ? (
        <div className="px-7 py-8 text-sm leading-7 text-[var(--text-soft)]">No staged regulatory pathway sources are available yet.</div>
      ) : (
        <div className="divide-y divide-white/60">
          {pathways.map((pathway) => (
            <div className="px-7 py-6" key={pathway.programId}>
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="soft">{pathway.company}</Badge>
                <Badge tone="soft">{pathway.drug}</Badge>
                <Badge tone="soft">{pathway.indication}</Badge>
              </div>
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Stages</p>
                    <div className="mt-3 space-y-3">
                      {pathway.stages.map((stage) => (
                        <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={stage.id}>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-[var(--text-strong)]">{stage.title}</p>
                            <Badge tone="soft">{stage.status}</Badge>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{stage.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Required documents</p>
                    <div className="mt-3 space-y-3">
                      {pathway.requiredDocuments.map((document) => (
                        <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={document.id}>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-[var(--text-strong)]">{document.name}</p>
                            <Badge tone="soft">{document.status}</Badge>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{document.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Open questions</p>
                    <div className="mt-3 space-y-3">
                      {pathway.openQuestions.map((question) => (
                        <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={question.id}>
                          <p className="text-sm leading-6 text-[var(--text-soft)]">{question.question}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Verification decisions</p>
                    <div className="mt-3 space-y-3">
                      {pathway.verificationDecisions.map((decision) => (
                        <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={decision.id}>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-[var(--text-strong)]">{decision.targetType.replace(/-/g, " ")}</p>
                            <Badge tone="soft">{decision.status}</Badge>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{decision.rationale}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Sources</p>
                    <div className="mt-3 space-y-3">
                      {pathway.sources.map((source) => (
                        <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={source.id}>
                          <p className="text-sm font-medium text-[var(--text-strong)]">{source.title}</p>
                          <p className="mt-2 text-sm text-[var(--text-soft)]">{source.sourceAuthority}</p>
                          <p className="mt-2 text-sm text-[var(--text-soft)]">
                            {source.announcedAt ? source.announcedAt.slice(0, 10) : "date unavailable"} · staged source-backed input
                          </p>
                          {source.summary ? <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{source.summary}</p> : null}
                          {source.url ? (
                            <a className="mt-3 inline-flex text-sm underline decoration-[var(--line-strong)] underline-offset-4" href={source.url} rel="noreferrer" target="_blank">
                              Open source-backed reference
                            </a>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}