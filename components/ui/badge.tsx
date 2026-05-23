import * as React from "react";

import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "soft" | "success";
};

const toneClasses = {
  default: "bg-[var(--accent-soft)] text-[var(--text-soft)]",
  soft: "bg-white/75 text-[var(--text-soft)] ring-1 ring-[var(--line)]",
  success: "bg-[rgba(222,239,228,0.85)] text-[#4E6A5D]",
};

export function Badge({ className, tone = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-[0.18em] uppercase",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
