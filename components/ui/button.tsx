import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = {
  primary: "bg-[var(--accent)] text-[var(--text-strong)] shadow-[0_16px_30px_rgba(183,178,205,0.28)] hover:bg-[var(--accent-strong)]",
  secondary: "bg-white/70 text-[var(--text-strong)] ring-1 ring-white/70 hover:bg-white/85",
  ghost: "bg-transparent text-[var(--text-soft)] hover:bg-white/55 hover:text-[var(--text-strong)]",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants;
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition duration-200 disabled:cursor-not-allowed disabled:opacity-60",
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
