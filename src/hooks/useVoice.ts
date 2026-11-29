"use client";

import { useState, useEffect, useCallback, useRef } from "react";

// Web Speech API interface definitions
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultList {
  [index: number]: {
    isFinal: boolean;
    [index: number]: SpeechRecognitionResultItem;
  };
  length: number;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface ISpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface IWindow extends Window {
  webkitSpeechRecognition?: new () => ISpeechRecognitionInstance;
  SpeechRecognition?: new () => ISpeechRecognitionInstance;
  webkitAudioContext?: typeof AudioContext;
}

export function useSpeechRecognition({
  onResult,
  onError,
  lang = "hi-IN",
}: {
  onResult?: (transcript: string) => void;
  onError?: (error: string) => void;
  lang?: string;
} = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  const recognitionRef = useRef<ISpeechRecognitionInstance | null>(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  const finalTranscriptRef = useRef("");
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio level visualizer refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    onResultRef.current = onResult;
    onErrorRef.current = onError;
  }, [onResult, onError]);

  const startAudioMeter = useCallback(async () => {
    try {
      if (typeof window === "undefined") return;
      const AudioCtx = window.AudioContext || (window as unknown as IWindow).webkitAudioContext;
      if (!AudioCtx) return;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateMeter = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setAudioLevel(normalized);

        animationFrameRef.current = requestAnimationFrame(updateMeter);
      };

      updateMeter();
    } catch (e) {
      console.warn("Audio meter warning:", e);
    }
  }, []);

  const stopAudioMeter = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  // Deliver final recognized speech
  const deliverFinalTranscript = useCallback(() => {
    const text = finalTranscriptRef.current.trim();
    if (text) {
      if (onResultRef.current) {
        onResultRef.current(text);
      }
      // Keep transcript visible on screen so the user can see what was heard!
      finalTranscriptRef.current = "";
      setInterimTranscript("");
    }
  }, []);

  // Fresh recognition creator function
  const createRecognition = useCallback(() => {
    if (typeof window === "undefined") return null;
    const win = window as unknown as IWindow;
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      return null;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      // Single-shot mode is the most reliable across all Chrome & Edge versions
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMessage(null);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let pieceFinal = "";
        let pieceInterim = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            pieceFinal += item[0].transcript + " ";
          } else {
            pieceInterim += item[0].transcript;
          }
        }

        if (pieceFinal) {
          finalTranscriptRef.current = (finalTranscriptRef.current + " " + pieceFinal).trim();
          setTranscript(finalTranscriptRef.current);
        }

        setInterimTranscript(pieceInterim);

        // Deliver when speech is final
        if (pieceFinal) {
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = setTimeout(() => {
            deliverFinalTranscript();
          }, 400);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.warn("Speech recognition error event:", event.error);
        if (event.error === "no-speech") return;

        let userMsg = "Mic error: " + event.error;
        if (event.error === "not-allowed") {
          userMsg = "Microphone blocked. Browser URL bar me 🔒 icon par click karke 'Allow Microphone' karein.";
        } else if (event.error === "network") {
          userMsg = "Internet speech service unavailable. Niche diye sample button use karein.";
        }

        setErrorMessage(userMsg);
        setIsListening(false);
        stopAudioMeter();
        if (onErrorRef.current && event.error !== "no-speech") {
          onErrorRef.current(userMsg);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAudioMeter();
        // If there is any recognized final text not yet sent, deliver it now
        if (finalTranscriptRef.current.trim()) {
          deliverFinalTranscript();
        }
      };

      return recognition;
    } catch (e) {
      console.error("SpeechRecognition instantiation failed:", e);
      setIsSupported(false);
      return null;
    }
  }, [deliverFinalTranscript, stopAudioMeter]);

  const startListening = useCallback(async () => {
    setErrorMessage(null);
    finalTranscriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");

    // Start hardware audio visualizer so user sees waves
    await startAudioMeter();

    // Create fresh instance to prevent Chrome stale state bugs
    const recognition = createRecognition();
    if (!recognition) {
      setErrorMessage("SpeechRecognition not supported in this browser.");
      stopAudioMeter();
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err) {
      console.warn("Recognition start failed:", err);
      try {
        recognition.abort();
        setTimeout(() => {
          recognition.start();
        }, 100);
      } catch {
        // ignore
      }
    }
  }, [createRecognition, startAudioMeter, stopAudioMeter]);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    stopAudioMeter();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, [stopAudioMeter]);

  const resetTranscript = useCallback(() => {
    finalTranscriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    errorMessage,
    audioLevel,
    startListening,
    stopListening,
    resetTranscript,
    setTranscript,
  };
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (onEnd) onEnd();
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "hi-IN";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) => v.lang.includes("hi-IN") || v.lang.includes("en-IN") || v.name.includes("India")
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
      if (onEnd) onEnd();
    }
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isSpeaking,
    speak,
    stop,
  };
}
