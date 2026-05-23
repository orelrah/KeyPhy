"use client";

import { motion } from "framer-motion";

import { KeyphyWordmark } from "@/components/brand/keyphy-wordmark";

interface IntroOverlayProps {
  onComplete: () => void;
}

export function IntroOverlay({ onComplete }: IntroOverlayProps) {
  return (
    <motion.div
      animate={{ opacity: 0, pointerEvents: "none" }}
      className="fixed inset-0 z-50 overflow-hidden bg-[linear-gradient(180deg,rgba(242,241,244,0.98),rgba(229,225,230,0.96))]"
      initial={{ opacity: 1 }}
      onAnimationComplete={onComplete}
      transition={{ delay: 2.75, duration: 0.75, ease: "easeInOut" }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_34%,rgba(255,255,255,0.76),transparent_24%),radial-gradient(circle_at_72%_26%,rgba(255,255,255,0.62),transparent_22%),radial-gradient(circle_at_42%_72%,rgba(217,215,221,0.18),transparent_28%)]" />
      <div className="absolute left-[20%] top-[34%] h-3 w-3 rounded-full bg-white/85 shadow-[0_0_24px_rgba(255,255,255,0.8)]" />
      <div className="absolute left-[28%] top-[29%] h-2 w-2 rounded-full bg-white/75 shadow-[0_0_20px_rgba(255,255,255,0.7)]" />
      <div className="absolute left-[34%] top-[39%] h-2.5 w-2.5 rounded-full bg-white/78 shadow-[0_0_22px_rgba(255,255,255,0.72)]" />
      <div className="absolute left-[46%] top-[30%] h-3.5 w-3.5 rounded-full bg-white/80 shadow-[0_0_26px_rgba(255,255,255,0.76)]" />
      <div className="absolute left-[54%] top-[38%] h-2.5 w-2.5 rounded-full bg-white/74 shadow-[0_0_20px_rgba(255,255,255,0.7)]" />
      <svg className="absolute inset-0 h-full w-full" fill="none" viewBox="0 0 100 100">
        <path d="M20 34 L28 29 L34 39 L46 30 L54 38" stroke="rgba(166,163,176,0.34)" strokeLinecap="round" strokeWidth="0.28" />
        <path d="M28 29 L46 30 L54 38" stroke="rgba(166,163,176,0.18)" strokeLinecap="round" strokeWidth="0.22" />
      </svg>
      <motion.div
        animate={{ opacity: 1, scale: 1 }}
        className="absolute left-1/2 top-1/2 flex w-[min(90vw,720px)] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-8"
        initial={{ opacity: 0, scale: 0.92 }}
        transition={{ delay: 1.1, duration: 0.6 }}
      >
        <div className="relative h-48 w-48 rounded-full border border-white/60 bg-[radial-gradient(circle,rgba(255,255,255,0.98),rgba(217,215,221,0.7)_40%,rgba(207,205,214,0.12)_70%,transparent_74%)] shadow-[0_40px_120px_rgba(166,163,176,0.14)]">
          <div className="absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30" />
        </div>
        <KeyphyWordmark className="items-center text-center" subtitle="Founder operating surface" titleClassName="text-7xl leading-none text-center" tone="muted" />
      </motion.div>
    </motion.div>
  );
}
