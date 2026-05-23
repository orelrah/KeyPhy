"use client";

import type { ReactNode } from "react";

import { IntroOverlay } from "@/components/app-shell/intro-overlay";
import { MobileNav } from "@/components/app-shell/mobile-nav";
import { Sidebar } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";
import { useIntroSequence } from "@/hooks/use-intro-sequence";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { dismissIntro, ready, showIntro } = useIntroSequence();

  return (
    <div className="shell-background min-h-screen">
      {ready && showIntro ? <IntroOverlay onComplete={dismissIntro} /> : null}
      <div className="relative mx-auto flex min-h-screen max-w-[1600px] gap-4 px-4 py-4 md:gap-6 md:px-6">
        <Sidebar />
        <div className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col rounded-[32px] border border-white/60 bg-[rgba(255,255,255,0.35)] p-4 shadow-[0_40px_120px_rgba(189,183,211,0.17)] backdrop-blur-2xl lg:p-6">
          <Topbar />
          <MobileNav />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
