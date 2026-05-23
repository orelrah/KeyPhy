"use client";

import { useDeferredValue, useState } from "react";

import { ResearchFeed } from "@/components/research/research-feed";
import { ResearchFilters } from "@/components/research/research-filters";
import { getResearchItems } from "@/services/feeds/feeds-service";

const researchItems = getResearchItems();
const tags = ["All", ...new Set(researchItems.flatMap((item) => item.tags))];

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const deferredQuery = useDeferredValue(query);

  const filteredItems = researchItems.filter((item) => {
    const matchesTag = activeTag === "All" || item.tags.includes(activeTag);
    const haystack = `${item.title} ${item.summary} ${item.source} ${item.tags.join(" ")}`.toLowerCase();
    const matchesQuery = haystack.includes(deferredQuery.toLowerCase());
    return matchesTag && matchesQuery;
  });

  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Research intelligence</p>
        <h1 className="mt-2 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)]">Signal quality over feed volume</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
          A founder-facing research feed with realistic mock data, search and tag filters, and clean room for future source integrations.
        </p>
      </div>
      <ResearchFilters activeTag={activeTag} onQueryChange={setQuery} onTagChange={setActiveTag} query={query} tags={tags} />
      <ResearchFeed items={filteredItems} />
    </div>
  );
}
