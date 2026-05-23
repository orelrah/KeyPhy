"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { KeyphyWordmark } from "@/components/brand/keyphy-wordmark";
import { navigationItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 border-r border-white/45 bg-[rgba(255,255,255,0.26)] px-5 py-8 backdrop-blur-xl md:block">
      <div className="h-full rounded-[34px] border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.58),rgba(255,255,255,0.34))] p-5 shadow-[0_24px_50px_rgba(166,163,176,0.12)]">
        <div className="mb-8 rounded-[30px] border border-white/65 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.42))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <KeyphyWordmark titleClassName="text-5xl leading-none" />
          <div className="mt-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--text-muted)]/65" />
            Founder product system
          </div>
        </div>
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                className={cn(
                  "flex items-center rounded-[22px] px-4 py-3 text-sm transition duration-200",
                  active
                    ? "border border-white/60 bg-[rgba(255,255,255,0.74)] text-[var(--text-strong)] shadow-[0_10px_24px_rgba(166,163,176,0.10)]"
                    : "border border-transparent text-[var(--text-soft)] hover:border-white/45 hover:bg-white/58 hover:text-[var(--text-strong)]",
                )}
                href={item.href}
                key={item.href}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
