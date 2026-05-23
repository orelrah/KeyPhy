"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { buildMockTranscript, createRecognizer, supportsSpeechRecognition } from "@/services/transcription/transcription-service";
import type { TranscriptEntry } from "@/types/assistant";

interface UseSpeechTranscriptionOptions {
  language: string;
  onTranscript: (entry: TranscriptEntry) => void;
}

export function useSpeechTranscription(options: UseSpeechTranscriptionOptions) {
  const [isListening, setIsListening] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognizerRef = useRef<ReturnType<typeof createRecognizer>>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const transcriptRef = useRef("");
  const onTranscriptRef = useRef(options.onTranscript);
  const languageRef = useRef(options.language);

  useEffect(() => {
    transcriptRef.current = currentTranscript;
  }, [currentTranscript]);

  useEffect(() => {
    onTranscriptRef.current = options.onTranscript;
    languageRef.current = options.language;
  }, [options.language, options.onTranscript]);

  useEffect(() => {
    setSpeechSupported(supportsSpeechRecognition());
  }, []);

  const commitTranscript = useCallback((text: string, source: "voice" | "mock") => {
    const cleanText = text.trim();

    if (!cleanText) {
      return;
    }

    onTranscriptRef.current({
      id: crypto.randomUUID(),
      text: cleanText,
      source,
      createdAt: new Date().toISOString(),
    });
  }, []);

  const stopListening = useCallback(() => {
    recognizerRef.current?.stop();

    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    setIsListening(false);
  }, []);

  const triggerMockFallback = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
    }

    fallbackTimerRef.current = window.setTimeout(() => {
      const transcript = buildMockTranscript();
      setCurrentTranscript(transcript);
      commitTranscript(transcript, "mock");
      setIsListening(false);
      setError("Voice permission was unavailable, so KeyPhy used local mock capture.");
    }, 900);
  }, [commitTranscript]);

  const startListening = useCallback(() => {
    setError(null);
    setCurrentTranscript("");
    transcriptRef.current = "";
    setIsListening(true);

    if (!supportsSpeechRecognition()) {
      triggerMockFallback();
      return;
    }

    recognizerRef.current = createRecognizer({
      language: languageRef.current,
      onResult: (transcript) => {
        setCurrentTranscript(transcript);
      },
      onError: (message) => {
        if (message.toLowerCase().includes("not-allowed") || message.toLowerCase().includes("permission")) {
          triggerMockFallback();
          return;
        }

        setError(message);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        commitTranscript(transcriptRef.current, "voice");
      },
    });

    recognizerRef.current?.start();
  }, [commitTranscript, triggerMockFallback]);

  useEffect(() => {
    return () => {
      recognizerRef.current?.abort();

      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  return {
    error,
    isListening,
    currentTranscript,
    startListening,
    stopListening,
    supportsSpeechRecognition: speechSupported,
  };
}
