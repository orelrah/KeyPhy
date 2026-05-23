"use client";

import { BriefingHero } from "@/components/briefing/briefing-hero";
import { BriefingTranscript } from "@/components/briefing/briefing-transcript";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { storageKeys } from "@/lib/constants";
import { getBriefingSections } from "@/services/briefing/briefing-service";

const sections = getBriefingSections();

export default function BriefingPage() {
  const [saved, setSaved] = useLocalStorage(storageKeys.savedBriefing, false);

  return (
    <div className="space-y-4 lg:space-y-6">
      <BriefingHero onSave={() => setSaved(true)} saved={saved} />
      <BriefingTranscript sections={sections} />
    </div>
  );
}
