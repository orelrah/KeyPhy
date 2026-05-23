"use client";

import { cn } from "@/lib/utils";

interface ToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function Toggle({ checked, onCheckedChange }: ToggleProps) {
  return (
    <button
      aria-pressed={checked}
      className={cn(
        "relative h-7 w-12 rounded-full transition duration-200",
        checked ? "bg-[var(--accent)]" : "bg-[var(--line)]",
      )}
      onClick={() => onCheckedChange(!checked)}
      type="button"
    >
      <span
        className={cn(
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition duration-200",
          checked ? "left-6" : "left-1",
        )}
      />
    </button>
  );
}
