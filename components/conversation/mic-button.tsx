import { Mic, MicOff, Waves } from "lucide-react";

import { cn } from "@/lib/utils";

interface MicButtonProps {
  isListening: boolean;
  onClick: () => void;
}

export function MicButton({ isListening, onClick }: MicButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-12 w-12 items-center justify-center rounded-full transition duration-200",
        isListening
          ? "bg-[linear-gradient(145deg,rgba(207,198,231,0.92),rgba(185,176,211,0.92))] text-white shadow-[0_14px_28px_rgba(181,174,207,0.35)]"
          : "bg-white/80 text-[var(--text-soft)]",
      )}
      onClick={onClick}
      type="button"
    >
      {isListening ? <Waves className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      <span className="sr-only">{isListening ? "Stop listening" : "Start listening"}</span>
    </button>
  );
}

export function MicCapabilityNotice({ supported }: { supported: boolean }) {
  return (
    <div className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
      {supported ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
      <span>{supported ? "Browser speech recognition available" : "Fallback mock transcription active"}</span>
    </div>
  );
}
