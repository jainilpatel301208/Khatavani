import React, { useState } from "react";
import { Mic, MicOff, Volume2, Loader2, Sparkles, ArrowRight } from "lucide-react";

interface VoiceHeroProps {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  audioLevel?: number;
  onToggleListen: () => void;
  interimTranscript: string;
  transcript: string;
  onQuickSimulate?: (text: string) => void;
}

export const VoiceHero: React.FC<VoiceHeroProps> = ({
  isListening,
  isProcessing,
  isSpeaking,
  audioLevel = 0,
  onToggleListen,
  interimTranscript,
  transcript,
  onQuickSimulate,
}) => {
  const [typedInput, setTypedInput] = useState("");

  const samplePrompts = [
    { label: "12 chai packets, ₹350 cash", text: "Aaj 12 packets chai beche, 350 rupaye cash." },
    { label: "5 kg aata, ₹480 UPI", text: "5 kg aata becha, 480 rupaye UPI se." },
    { label: "Doodh 2 packet kharide, ₹120", text: "Doodh ke 2 packet kharide, 120 rupaye cash." },
    { label: "Aaj ki total sale kya hai?", text: "Aaj ki total sale kya hai?" },
    { label: "Kaunsa stock kam hai?", text: "Kaunsa stock kam hai?" },
    { label: "Chai 10 packet stock add karo", text: "Chai 10 packet stock add karo." },
  ];

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typedInput.trim() && onQuickSimulate) {
      onQuickSimulate(typedInput.trim());
      setTypedInput("");
    }
  };

  return (
    <div className="bg-[#18181b] text-zinc-100 rounded-3xl p-6 sm:p-7 border border-zinc-800 shadow-md relative overflow-hidden">
      <div className="flex flex-col items-center text-center">
        {/* Status indicator with live audio meter */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className={`w-2.5 h-2.5 rounded-full transition-colors ${
              isListening
                ? audioLevel > 15
                  ? "bg-emerald-400 scale-125"
                  : "bg-emerald-500"
                : isProcessing
                ? "bg-amber-400 animate-pulse"
                : "bg-zinc-600"
            }`}
          />
          <span className="text-xs font-medium text-zinc-400 tracking-wide">
            {isListening
              ? audioLevel > 10
                ? "Awaaz detect ho rahi hai... bolein"
                : "Sun raha hoon... Boliye"
              : isProcessing
              ? "Samajh raha hoon..."
              : isSpeaking
              ? "Bol raha hoon..."
              : "Voice-First Ledger Active"}
          </span>
        </div>

        {/* Live Audio Level Wave Bar */}
        {isListening && (
          <div className="flex items-center gap-1 h-3 mb-2">
            {[1, 2, 3, 4, 5, 6, 7].map((bar) => {
              const heightMultiplier = Math.max(
                20,
                Math.min(100, audioLevel * (bar % 2 === 0 ? 1.4 : 0.9))
              );
              return (
                <span
                  key={bar}
                  style={{ height: `${heightMultiplier}%` }}
                  className="w-1 bg-emerald-400 rounded-full transition-all duration-75"
                />
              );
            })}
          </div>
        )}

        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 mb-1 tracking-tight">
          Boliye — aaj ki sale ya kharcha record karein
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 mb-5 max-w-md">
          Hindi, Hinglish, ya English me bolein. Khatavani sab samajh kar record karega.
        </p>

        {/* Central Physical Button */}
        <div className="relative my-2">
          {isListening && (
            <>
              <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping scale-125 duration-1000" />
              <div className="absolute -inset-3 rounded-full border-2 border-red-500/30 animate-pulse" />
            </>
          )}

          <button
            onClick={onToggleListen}
            disabled={isProcessing}
            aria-label={isListening ? "Stop listening" : "Start speaking"}
            className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all border select-none cursor-pointer ${
              isListening
                ? "bg-red-600 hover:bg-red-700 text-white border-red-500 ring-4 ring-red-500/30 shadow-lg shadow-red-900/30"
                : isProcessing
                ? "bg-zinc-800 text-zinc-400 border-zinc-700 cursor-wait"
                : isSpeaking
                ? "bg-emerald-700 text-white border-emerald-600 ring-4 ring-emerald-500/20"
                : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 ring-4 ring-emerald-500/20 hover:shadow-lg hover:shadow-emerald-900/30 active:scale-95"
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-8 h-8 animate-spin mb-1 text-zinc-300" />
                <span className="text-[11px] font-semibold text-zinc-300">Samajh raha...</span>
              </>
            ) : isSpeaking ? (
              <>
                <Volume2 className="w-8 h-8 mb-1 animate-bounce" />
                <span className="text-[11px] font-semibold">Bol raha...</span>
              </>
            ) : isListening ? (
              <>
                <MicOff className="w-8 h-8 mb-1 animate-pulse" />
                <span className="text-[11px] font-semibold">Sun raha... Stop</span>
              </>
            ) : (
              <>
                <Mic className="w-9 h-9 mb-1" />
                <span className="text-xs font-bold uppercase tracking-wider">Tap & Boliye</span>
              </>
            )}
          </button>
        </div>

        {/* Live Audio / Transcript strip (Permanent visible feedback) */}
        <div className="mt-5 w-full max-w-lg min-h-[64px] bg-zinc-900/90 rounded-2xl px-4 py-3 border border-zinc-700 flex items-center justify-center text-center shadow-inner">
          {interimTranscript ? (
            <p className="text-xs sm:text-sm text-emerald-400 font-semibold tracking-wide animate-pulse">
              &ldquo;{interimTranscript}&rdquo;
            </p>
          ) : transcript ? (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-xs sm:text-sm text-zinc-100 font-semibold">
                &ldquo;{transcript}&rdquo;
              </p>
            </div>
          ) : isProcessing ? (
            <p className="text-xs text-zinc-300 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Detail nikal rahe hain (AI Extraction)...</span>
            </p>
          ) : isListening ? (
            <p className="text-xs sm:text-sm text-emerald-400 font-medium">
              Sun raha hoon... Boliye...
            </p>
          ) : (
            <p className="text-xs sm:text-sm text-zinc-300">
              Mic dabayein aur bolein: <span className="text-emerald-400 font-semibold">&ldquo;Aaj 12 packets chai beche 350 rupaye cash&rdquo;</span>
            </p>
          )}
        </div>

        {/* Direct Voice-Text Input Bar (Instant Ledger Bar) */}
        <form onSubmit={handleManualSubmit} className="mt-4 w-full max-w-lg flex items-center gap-2">
          <input
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder="Yahan sentence likhein (ya Mac Fn+Fn dictation use karein)..."
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!typedInput.trim() || isProcessing}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Record</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Quick Simulation Chips */}
        {onQuickSimulate && (
          <div className="mt-5 w-full max-w-lg">
            <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-400 font-semibold mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Test Audio Prompts (One-Tap Voice Demo):</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => onQuickSimulate(p.text)}
                  disabled={isListening || isProcessing}
                  className="px-3 py-1.5 text-xs bg-zinc-800/95 hover:bg-zinc-700 active:bg-zinc-600 text-zinc-200 rounded-xl border border-zinc-700/80 transition-all cursor-pointer font-medium shadow-xs"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
