import { Search } from "lucide-react";

import { KeyphyWordmark } from "@/components/brand/keyphy-wordmark";
import { Input } from "@/components/ui/input";

export function Topbar() {
  return (
    <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4 lg:flex-1">
        <div className="shrink-0 md:hidden">
          <KeyphyWordmark subtitle="Founder operating surface" titleClassName="text-4xl leading-none" />
        </div>
        <div className="relative max-w-xl flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input className="border-white/60 bg-white/65 pl-11" placeholder="Search insights, papers, agents, priorities..." />
        </div>
      </div>
      <div className="flex items-center gap-4 self-end lg:self-auto">
        <div className="rounded-full border border-white/70 bg-white/65 px-4 py-2 shadow-[0_12px_24px_rgba(166,163,176,0.12)]">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--text-muted)]">Founder workspace</p>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-white/70 bg-white/65 px-3 py-2 shadow-[0_12px_24px_rgba(166,163,176,0.12)]">
          <div>
            <p className="text-sm font-medium text-[var(--text-strong)]">Orel</p>
            <p className="text-xs text-[var(--text-muted)]">Founder & CEO</p>
          </div>
        </div>
      </div>
    </div>
  );
}
