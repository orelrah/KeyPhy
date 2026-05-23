import { mockBriefing } from "@/data/mock/briefing";
import { storageKeys } from "@/lib/constants";
import { readStorage, writeStorage } from "@/services/storage/local-store";

export function getBriefingSections() {
  return mockBriefing;
}

export function isBriefingSaved() {
  return readStorage(storageKeys.savedBriefing, false);
}

export function setBriefingSaved(nextValue: boolean) {
  writeStorage(storageKeys.savedBriefing, nextValue);
}
