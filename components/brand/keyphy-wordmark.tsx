import { cn } from "@/lib/utils";

interface KeyphyWordmarkProps {
  className?: string;
  subtitle?: string;
  titleClassName?: string;
  tone?: "default" | "muted";
}

export function KeyphyWordmark({
  className,
  subtitle = "Key . Physics . Discovery",
  titleClassName,
  tone = "default",
}: KeyphyWordmarkProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <p
        className={cn(
          "font-heading tracking-[-0.08em]",
          tone === "default" ? "text-[var(--text-strong)]" : "text-[var(--text-soft)]",
          titleClassName,
        )}
      >
        KeyPhy
      </p>
      <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--text-muted)]">{subtitle}</p>
    </div>
  );
}