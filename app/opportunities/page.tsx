import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { getOpportunities } from "@/services/feeds/feeds-service";

const opportunities = getOpportunities();

export default function OpportunitiesPage() {
  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Opportunity radar</p>
        <h1 className="mt-2 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)]">Funding, partnerships, and strategic openings</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
          Mocked opportunity intelligence designed as a future integration surface for grants, partnerships, and internal strategic plays.
        </p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {opportunities.map((item) => (
          <OpportunityCard item={item} key={item.id} />
        ))}
      </div>
    </div>
  );
}
