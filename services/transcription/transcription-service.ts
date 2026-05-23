type RecognitionEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type BrowserSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  }
}

interface RecognizerHandlers {
  onResult: (transcript: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
  language: string;
}

export function supportsSpeechRecognition() {
  if (typeof window === "undefined") {
    return false;
  }

  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createRecognizer(handlers: RecognizerHandlers) {
  if (typeof window === "undefined") {
    return null;
  }

  const RecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!RecognitionConstructor) {
    return null;
  }

  const recognition = new RecognitionConstructor();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = handlers.language;

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((result) => result[0]?.transcript ?? "")
      .join(" ")
      .trim();

    handlers.onResult(transcript);
  };

  recognition.onerror = (event) => {
    handlers.onError(event.error ?? "Speech recognition error");
  };

  recognition.onend = () => {
    handlers.onEnd();
  };

  return recognition;
}

export function buildMockTranscript() {
  const mockSamples = [
    "Capture a tighter founder memo on the FDA signal and convert the follow-up into two tasks.",
    "Summarize the new structure-prediction paper and tell me whether it changes this week priorities.",
    "Create a short partnership prep note focused on inflammation platform differentiation.",
  ];

  return mockSamples[Math.floor(Math.random() * mockSamples.length)];
}
