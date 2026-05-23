"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigationItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="mb-5 flex gap-2 overflow-x-auto pb-1 md:hidden">
      {navigationItems.map((item) => (
        <Link
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-2 text-sm transition",
            pathname === item.href
              ? "bg-[var(--accent-soft)] text-[var(--text-strong)]"
              : "bg-white/55 text-[var(--text-soft)]",
          )}
          href={item.href}
          key={item.href}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
