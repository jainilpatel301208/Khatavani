import React from "react";
import { Mic, BookOpen } from "lucide-react";

export const HowItWorksGuide: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-emerald-600" />
        <h3 className="text-sm sm:text-base font-bold text-zinc-900">
          How It Works (Judges & User Voice Guide)
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm mb-5">
        <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
          <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center mb-2 text-xs">
            1
          </div>
          <h4 className="font-bold text-zinc-900 mb-1">Voice-First Capture</h4>
          <p className="text-zinc-600 leading-relaxed text-xs">
            Shopkeeper taps the mic and speaks naturally in Hindi, Hinglish, or English. Supported: sales, expenses, amounts, payment modes, and stock.
          </p>
        </div>

        <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
          <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center mb-2 text-xs">
            2
          </div>
          <h4 className="font-bold text-zinc-900 mb-1">AI Extraction & Confirmation</h4>
          <p className="text-zinc-600 leading-relaxed text-xs">
            Automatic extraction of item, qty, amount, and payment mode. Shopkeeper can confirm on screen or just say <em className="text-zinc-900 font-semibold">&ldquo;Haan, save karo&rdquo;</em>.
          </p>
        </div>

        <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
          <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center mb-2 text-xs">
            3
          </div>
          <h4 className="font-bold text-zinc-900 mb-1">Spoken Business Intelligence</h4>
          <p className="text-zinc-600 leading-relaxed text-xs">
            Ask <em className="text-zinc-900 font-semibold">&ldquo;Aaj ki total sale kya hai?&rdquo;</em> or <em className="text-zinc-900 font-semibold">&ldquo;Kaunsa stock kam hai?&rdquo;</em> and get immediate spoken audio voice replies.
          </p>
        </div>
      </div>

      {/* Voice commands cheat sheet */}
      <div className="pt-4 border-t border-zinc-200">
        <span className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
          Supported Voice Commands:
        </span>
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { cmd: "Haan, save karo", desc: "Draft save karein (0-click)" },
            { cmd: "Cancel karo", desc: "Draft cancel karein" },
            { cmd: "Amount 400 karo", desc: "Amount update karein" },
            { cmd: "Cash nahi, UPI karo", desc: "Payment mode badlein" },
            { cmd: "Aaj ki total sale kya hai?", desc: "Total sale sunein" },
            { cmd: "Aaj ka profit kya hai?", desc: "Munafa sunein" },
            { cmd: "Kaunsa stock kam hai?", desc: "Low-stock alert sunein" },
            { cmd: "Aaj ki summary sunao", desc: "Puri summary sunein" },
          ].map((item, i) => (
            <div
              key={i}
              className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between"
            >
              <div className="flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-semibold text-zinc-900">&ldquo;{item.cmd}&rdquo;</span>
              </div>
              <span className="text-[11px] text-zinc-500">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
