"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ResearchFiltersProps {
  activeTag: string;
  onQueryChange: (value: string) => void;
  onTagChange: (value: string) => void;
  query: string;
  tags: string[];
}

export function ResearchFilters({ activeTag, onQueryChange, onTagChange, query, tags }: ResearchFiltersProps) {
  return (
    <div className="space-y-4">
      <Input placeholder="Filter research signals or search by keyword..." value={query} onChange={(event) => onQueryChange(event.target.value)} />
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            className={cn(
              "rounded-full px-4 py-2 text-sm transition",
              activeTag === tag ? "bg-[var(--accent-soft)] text-[var(--text-strong)]" : "bg-white/60 text-[var(--text-soft)]",
            )}
            key={tag}
            onClick={() => onTagChange(tag)}
            type="button"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
