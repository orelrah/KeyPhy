import * as React from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-white/60 bg-white/60 p-5 shadow-[0_24px_80px_rgba(188,182,210,0.18)] backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
