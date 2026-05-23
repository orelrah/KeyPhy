"use client";

import { useEffect, useState } from "react";

import { storageKeys } from "@/lib/constants";

export function useIntroSequence() {
  const [showIntro, setShowIntro] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const seenIntro = window.localStorage.getItem(storageKeys.introSeen) === "true";

    setShowIntro(!seenIntro);
    setReady(true);
  }, []);

  const dismissIntro = () => {
    window.localStorage.setItem(storageKeys.introSeen, "true");
    setShowIntro(false);
  };

  return {
    ready,
    showIntro,
    dismissIntro,
  };
}
