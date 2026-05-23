import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { KeyphyWordmark } from "@/components/brand/keyphy-wordmark";
import { AssistantStage } from "@/components/dashboard/assistant-stage";
import { Card } from "@/components/ui/card";

export function FounderHero() {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,0.92fr)_minmax(420px,1.08fr)]">
      <Card className="relative overflow-hidden p-8 lg:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_18%,rgba(255,255,255,0.9),transparent_28%),radial-gradient(circle_at_80%_24%,rgba(255,255,255,0.5),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0.3),rgba(217,215,221,0.08))]" />
        <div className="relative max-w-2xl">
          <p className="text-xs uppercase tracking-[0.34em] text-[var(--text-muted)]">Founder operating surface</p>
          <KeyphyWordmark className="mt-6" titleClassName="text-[clamp(4rem,9vw,7.5rem)] leading-none" />
          <h1 className="mt-8 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)] lg:text-6xl">
            Drug discovery leadership, reduced to the next clear move.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--text-soft)] lg:text-lg">
            The homepage now prioritizes one calm interface, stronger whitespace, and clearer sequencing. KeyPhy should feel more like a premium product surface and less like a dashboard assembled from references.
          </p>
          <div className="mt-8">
            <Link className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--text-strong)] shadow-[0_16px_28px_rgba(166,163,176,0.16)] transition hover:bg-[var(--accent-strong)]" href="/briefing">
              Open founder briefing
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 text-sm text-[var(--text-muted)] sm:grid-cols-3">
            <div>
              <p className="text-xl font-semibold text-[var(--text-strong)]">Quiet</p>
              <p>one primary interface</p>
            </div>
            <div>
              <p className="text-xl font-semibold text-[var(--text-strong)]">Guided</p>
              <p>progressive reveal of deeper work</p>
            </div>
            <div>
              <p className="text-xl font-semibold text-[var(--text-strong)]">Scientific</p>
              <p>approved bot, textures, and brand language</p>
            </div>
          </div>
        </div>
      </Card>
      <AssistantStage />
    </div>
  );
}
