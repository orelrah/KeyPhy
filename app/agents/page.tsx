import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { AgentCard } from "@/components/agents/agent-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getAgentCards } from "@/services/feeds/feeds-service";

const agents = getAgentCards();

export default function AgentsPage() {
  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Agent fleet</p>
        <h1 className="mt-2 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)]">Specialized operating agents</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
          Each agent is mocked for now, but the page is structured as a modular control surface for future orchestration and provider integrations.
        </p>
      </div>
      <Card className="p-6 lg:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="soft">First real department</Badge>
            <h2 className="mt-4 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">FDA clinical-trial-results workspace</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">
              The first platform slice is now a dedicated FDA route with a real FDA application boundary, source-backed persistence, and an explicit follow-up task bridge.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--text-strong)] shadow-[0_16px_28px_rgba(166,163,176,0.16)] transition hover:bg-[var(--accent-strong)]"
            href="/departments/fda"
          >
            Open FDA department
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>
      <div className="grid gap-4 xl:grid-cols-3">
        {agents.map((agent) => (
          <AgentCard agent={agent} key={agent.id} />
        ))}
      </div>
    </div>
  );
}
