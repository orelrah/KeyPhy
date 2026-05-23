"use client";

import { startTransition, useState } from "react";

import { ChatPanel } from "@/components/conversation/chat-panel";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSpeechTranscription } from "@/hooks/use-speech-transcription";
import { storageKeys } from "@/lib/constants";
import { createAssistantReply, createUserMessage, getInitialConversation } from "@/services/assistant/assistant-service";
import type { TranscriptEntry } from "@/types/assistant";

export function AssistantPanel() {
  const [messages, setMessages] = useLocalStorage(storageKeys.chat, getInitialConversation());
  const [transcripts, setTranscripts] = useLocalStorage<TranscriptEntry[]>(storageKeys.transcripts, []);
  const [draft, setDraft] = useState("");

  const appendTranscript = (entry: TranscriptEntry) => {
    startTransition(() => {
      setTranscripts((current) => [...current, entry]);
      setMessages((current) => [
        ...current,
        createUserMessage(entry.text, "voice"),
        createAssistantReply(entry.text),
      ]);
    });
  };

  const { currentTranscript, error, isListening, startListening, stopListening, supportsSpeechRecognition } =
    useSpeechTranscription({
      language: "en-US",
      onTranscript: appendTranscript,
    });

  const handleSend = () => {
    const cleanDraft = draft.trim();

    if (!cleanDraft) {
      return;
    }

    startTransition(() => {
      setMessages((current) => [
        ...current,
        createUserMessage(cleanDraft, "text"),
        createAssistantReply(cleanDraft),
      ]);
      setDraft("");
    });
  };

  return (
    <ChatPanel
      currentTranscript={currentTranscript}
      draft={draft}
      error={error}
      isListening={isListening}
      messages={messages}
      onDraftChange={setDraft}
      onMicToggle={isListening ? stopListening : startListening}
      onSend={handleSend}
      speechSupported={supportsSpeechRecognition}
      transcriptCount={transcripts.length}
    />
  );
}
