import { Headphones, Save, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface BriefingHeroProps {
  onSave: () => void;
  saved: boolean;
}

export function BriefingHero({ onSave, saved }: BriefingHeroProps) {
  return (
    <Card className="p-8 lg:p-10">
      <Badge tone="soft">Daily executive briefing</Badge>
      <h1 className="mt-5 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)] lg:text-5xl">
        The founder brief for today.
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
        This page holds the executive-style synthesis, transcript-like blocks, and a clear save action. Audio output and podcast conversion are intentionally left as future-ready placeholders.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={onSave}>
          <Save className="mr-2 h-4 w-4" />
          {saved ? "Saved to briefing stack" : "Save briefing"}
        </Button>
        <Button variant="secondary">
          <Headphones className="mr-2 h-4 w-4" />
          Listen placeholder
        </Button>
        <Button variant="ghost">
          <Sparkles className="mr-2 h-4 w-4" />
          Turn into podcast placeholder
        </Button>
      </div>
    </Card>
  );
}
