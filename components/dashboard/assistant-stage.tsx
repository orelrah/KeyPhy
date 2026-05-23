import { Card } from "@/components/ui/card";

const capabilityLines = [
  "Summarize the research shift.",
  "Turn this into founder priorities.",
  "Capture a note and make it actionable.",
];

export function AssistantStage() {
  return (
    <Card className="relative overflow-hidden p-8 lg:p-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_22%,rgba(255,255,255,0.9),rgba(255,255,255,0)_38%),linear-gradient(180deg,rgba(255,255,255,0.36),rgba(217,215,221,0.16))]" />
      <div className="absolute left-1/2 top-[42%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98),rgba(217,215,221,0.72)_38%,rgba(207,205,214,0.12)_68%,transparent_72%)] blur-[1px]" />
      <div className="absolute left-1/2 top-[42%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/55" />
      <div className="absolute left-1/2 top-[42%] h-88 w-88 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/35" />
      <div className="absolute left-[20%] top-[30%] h-3 w-3 rounded-full bg-white/80 shadow-[0_0_22px_rgba(255,255,255,0.85)]" />
      <div className="absolute right-[24%] top-[22%] h-2 w-2 rounded-full bg-white/85 shadow-[0_0_20px_rgba(255,255,255,0.82)]" />
      <div className="absolute bottom-[26%] left-[28%] h-2.5 w-2.5 rounded-full bg-white/70 shadow-[0_0_18px_rgba(255,255,255,0.78)]" />

      <div className="relative flex min-h-[420px] flex-col justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.34em] text-[var(--text-muted)]">Assistant stage</p>
          <h2 className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)] lg:text-4xl">Molecular Buddy</h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-[var(--text-soft)]">
            A calm decision surface for scientific summaries, founder prompts, and captured notes. The final character asset can land here later without changing the surrounding composition.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {capabilityLines.map((line) => (
            <div className="rounded-[22px] border border-white/60 bg-white/58 px-4 py-4 text-sm text-[var(--text-soft)] shadow-[0_14px_28px_rgba(166,163,176,0.08)]" key={line}>
              {line}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}