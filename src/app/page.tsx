"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  Transaction,
  InventoryItem,
  ExtractedTransaction,
  DailySummary,
  ExtractionResult,
  PaymentMode,
} from "@/types";
import {
  getStoredTransactions,
  saveStoredTransactions,
  getStoredInventory,
  saveStoredInventory,
  resetToDemoData,
  computeSummary,
  updateInventoryForTransaction,
} from "@/lib/storage";
import { useSpeechRecognition, useSpeechSynthesis } from "@/hooks/useVoice";
import { VoiceHero } from "@/components/VoiceHero";
import { ConfirmationCard } from "@/components/ConfirmationCard";
import { DailySummaryCards } from "@/components/DailySummaryCards";
import { InventoryAlerts } from "@/components/InventoryAlerts";
import { TransactionHistory } from "@/components/TransactionHistory";
import { ManualEntryModal } from "@/components/ManualEntryModal";
import { HowItWorksGuide } from "@/components/HowItWorksGuide";

export default function KhatavaniHome() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [draft, setDraft] = useState<ExtractedTransaction | null>(null);
  const draftRef = React.useRef<ExtractedTransaction | null>(null);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  const [draftSource, setDraftSource] = useState<string>("fallback-parser");
  const [lastTranscript, setLastTranscript] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    text: string;
    type: "info" | "success" | "warning";
  } | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [audioFeedbackEnabled, setAudioFeedbackEnabled] = useState(true);

  const [selectedLang, setSelectedLang] = useState<string>("hi-IN");

  const startListeningRef = React.useRef<(() => void) | null>(null);

  const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis();

  const vocalize = useCallback(
    (text: string, onDone?: () => void) => {
      if (audioFeedbackEnabled) {
        speak(text, onDone);
      } else if (onDone) {
        onDone();
      }
    },
    [audioFeedbackEnabled, speak]
  );

  useEffect(() => {
    const loadedTx = getStoredTransactions();
    const loadedInv = getStoredInventory();
    setTransactions(loadedTx);
    setInventory(loadedInv);
  }, []);

  const summary: DailySummary = computeSummary(transactions);

  const handleSaveDraft = useCallback(() => {
    if (!draft || !draft.amount || draft.amount <= 0) return;

    const todayStr = new Date().toISOString().split("T")[0];
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: draft.type,
      item_or_service: draft.item_or_service || "Item",
      quantity: draft.quantity,
      unit: draft.unit,
      amount: draft.amount,
      payment_mode: draft.payment_mode,
      customer_name: draft.customer_name,
      date: draft.date === "yesterday" ? "yesterday" : todayStr,
      created_at: new Date().toISOString(),
      raw_transcript: lastTranscript,
      confidence: draft.confidence || 0.95,
      status: "saved",
    };

    const updatedTx = [newTx, ...transactions];
    setTransactions(updatedTx);
    saveStoredTransactions(updatedTx);

    let lowStockNotice = "";
    if (draft.type === "sale" && draft.quantity && draft.quantity > 0) {
      const { updatedInventory, matchedItem, isLowStock } =
        updateInventoryForTransaction(inventory, draft.item_or_service, draft.quantity);

      if (matchedItem) {
        setInventory(updatedInventory);
        saveStoredInventory(updatedInventory);
        if (isLowStock) {
          lowStockNotice = ` Dhyan dein, ${matchedItem.name} ka stock kam bacha hai!`;
        }
      }
    }

    const spokenText = `₹${draft.amount} ki entry save ho gayi.${lowStockNotice}`;
    setFeedbackMessage({
      text: `Saved: ₹${draft.amount} ${draft.type} (${draft.payment_mode})`,
      type: "success",
    });

    vocalize(spokenText);
    setDraft(null);
  }, [draft, lastTranscript, transactions, inventory, vocalize]);

  const handleCancelDraft = useCallback(() => {
    setDraft(null);
    setFeedbackMessage({ text: "Draft cancel kar diya.", type: "info" });
    vocalize("Draft cancel kar diya.");
  }, [vocalize]);

  const processVoiceResult = useCallback(
    async (spokenText: string) => {
      if (!spokenText || !spokenText.trim()) return;

      setLastTranscript(spokenText);
      setFeedbackMessage(null);

      // Instant Client-Side Interceptor for "save" / "सेव" / "हाँ" / "સાચવો" / "હા" commands
      const lower = spokenText.toLowerCase().trim();
      const isSaveCommand =
        lower.includes("save") ||
        lower.includes("seve") ||
        lower.includes("सेव") ||
        lower.includes("સેવ") ||
        lower.includes("સાચવો") ||
        lower.includes("સાચવી") ||
        lower.includes("हाँ") ||
        lower.includes("હા") ||
        lower.includes("ha") ||
        lower.includes("theek") ||
        lower.includes("ઠીક") ||
        lower.includes("confirm") ||
        lower.includes("likh do") ||
        lower.includes("લખી લો") ||
        lower.includes("jod do");

      const currentDraft = draftRef.current;
      if (isSaveCommand && currentDraft && currentDraft.amount > 0) {
        const todayStr = new Date().toISOString().split("T")[0];
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          type: currentDraft.type,
          item_or_service: currentDraft.item_or_service || "Item",
          quantity: currentDraft.quantity,
          unit: currentDraft.unit,
          amount: currentDraft.amount,
          payment_mode: currentDraft.payment_mode,
          customer_name: currentDraft.customer_name,
          date: currentDraft.date === "yesterday" ? "yesterday" : todayStr,
          created_at: new Date().toISOString(),
          raw_transcript: spokenText,
          confidence: currentDraft.confidence || 0.95,
          status: "saved",
        };

        setTransactions((prev) => {
          const updated = [newTx, ...prev];
          saveStoredTransactions(updated);
          return updated;
        });

        let lowStockNotice = "";
        if (currentDraft.type === "sale" && currentDraft.quantity && currentDraft.quantity > 0) {
          const { updatedInventory, matchedItem, isLowStock } =
            updateInventoryForTransaction(inventory, currentDraft.item_or_service, currentDraft.quantity);

          if (matchedItem) {
            setInventory(updatedInventory);
            saveStoredInventory(updatedInventory);
            if (isLowStock) {
              lowStockNotice = ` Dhyan dein, ${matchedItem.name} ka stock kam bacha hai!`;
            }
          }
        }

        const spokenTextReply = `₹${currentDraft.amount} ki entry save ho gayi.${lowStockNotice}`;
        setFeedbackMessage({
          text: `Saved: ₹${currentDraft.amount} ${currentDraft.type} (${currentDraft.payment_mode})`,
          type: "success",
        });

        vocalize(spokenTextReply);
        setDraft(null);
        setIsProcessing(false);
        return;
      }

      setIsProcessing(true);

      try {
        const res = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: spokenText }),
        });

        const data: ExtractionResult & { source?: string } = await res.json();
        setDraftSource(data.source || "fallback-parser");

        if (data.intent === "voice_command") {
          const currentDraft = draftRef.current;
          if (data.command === "save_draft") {
            if (currentDraft && currentDraft.amount > 0) {
              const todayStr = new Date().toISOString().split("T")[0];
              const newTx: Transaction = {
                id: `tx-${Date.now()}`,
                type: currentDraft.type,
                item_or_service: currentDraft.item_or_service || "Item",
                quantity: currentDraft.quantity,
                unit: currentDraft.unit,
                amount: currentDraft.amount,
                payment_mode: currentDraft.payment_mode,
                customer_name: currentDraft.customer_name,
                date: currentDraft.date === "yesterday" ? "yesterday" : todayStr,
                created_at: new Date().toISOString(),
                raw_transcript: lastTranscript,
                confidence: currentDraft.confidence || 0.95,
                status: "saved",
              };

              setTransactions((prev) => {
                const updated = [newTx, ...prev];
                saveStoredTransactions(updated);
                return updated;
              });

              let lowStockNotice = "";
              if (currentDraft.type === "sale" && currentDraft.quantity && currentDraft.quantity > 0) {
                const { updatedInventory, matchedItem, isLowStock } =
                  updateInventoryForTransaction(inventory, currentDraft.item_or_service, currentDraft.quantity);

                if (matchedItem) {
                  setInventory(updatedInventory);
                  saveStoredInventory(updatedInventory);
                  if (isLowStock) {
                    lowStockNotice = ` Dhyan dein, ${matchedItem.name} ka stock kam bacha hai!`;
                  }
                }
              }

              const spokenText = `₹${currentDraft.amount} ki entry save ho gayi.${lowStockNotice}`;
              setFeedbackMessage({
                text: `Saved: ₹${currentDraft.amount} ${currentDraft.type} (${currentDraft.payment_mode})`,
                type: "success",
              });

              vocalize(spokenText);
              setDraft(null);
            } else {
              setFeedbackMessage({ text: "Koi draft save karne ke liye nahi hai.", type: "info" });
              vocalize("Koi draft save karne ke liye nahi hai.");
            }
          } else if (data.command === "cancel_draft") {
            handleCancelDraft();
          } else if (data.command === "update_amount" && currentDraft) {
            const newAmount = Number(data.update_value);
            if (newAmount > 0) {
              setDraft((prev) => (prev ? { ...prev, amount: newAmount } : null));
              setFeedbackMessage({ text: `Amount ₹${newAmount} kar diya.`, type: "success" });
              vocalize(`Amount ₹${newAmount} kar diya.`);
            }
          } else if (data.command === "update_payment" && currentDraft) {
            const newMode = String(data.update_value) as PaymentMode;
            setDraft((prev) => (prev ? { ...prev, payment_mode: newMode } : null));
            setFeedbackMessage({ text: `Payment mode ${newMode} kar diya.`, type: "success" });
            vocalize(`Payment mode ${newMode} kar diya.`);
          }
          setIsProcessing(false);
          return;
        }

        if (data.intent === "query_summary") {
          const currentSummary = computeSummary(transactions);

          if (data.query_type === "total_sales") {
            const reply = `Aaj ki total sale ₹${currentSummary.totalSales} hai.`;
            setFeedbackMessage({ text: reply, type: "info" });
            vocalize(reply);
          } else if (data.query_type === "cash_received") {
            const reply = `Aaj cash me ₹${currentSummary.cashReceived} mile hain.`;
            setFeedbackMessage({ text: reply, type: "info" });
            vocalize(reply);
          } else if (data.query_type === "upi_received") {
            const reply = `Aaj UPI se ₹${currentSummary.upiReceived} receive huye hain.`;
            setFeedbackMessage({ text: reply, type: "info" });
            vocalize(reply);
          } else if (data.query_type === "today_profit") {
            const reply = `Aaj ka munafa ₹${currentSummary.profit} hai.`;
            setFeedbackMessage({ text: reply, type: "info" });
            vocalize(reply);
          } else if (data.query_type === "low_stock") {
            const lowItems = inventory.filter((i) => i.current_stock <= i.low_stock_threshold);
            if (lowItems.length === 0) {
              const reply = "Sabhi items ka stock theek hai.";
              setFeedbackMessage({ text: reply, type: "info" });
              vocalize(reply);
            } else {
              const itemNames = lowItems.map((i) => `${i.name} (${i.current_stock})`).join(", ");
              const reply = `Ye stock kam hai: ${itemNames}`;
              setFeedbackMessage({ text: reply, type: "warning" });
              vocalize(reply);
            }
          } else {
            const reply = `Aaj ki summary: Total sale ₹${currentSummary.totalSales}, kharcha ₹${currentSummary.totalExpenses}, net munafa ₹${currentSummary.profit}.`;
            setFeedbackMessage({ text: reply, type: "info" });
            vocalize(reply);
          }
          setIsProcessing(false);
          return;
        }

        // Voice Stock Update Handler
        if (data.intent === "update_stock") {
          const itemName = data.stock_item || "Chai packets";
          const qty = data.stock_quantity || 5;
          const isAdd = data.stock_action !== "reduce";

          let updatedName = itemName;
          const updated = inventory.map((inv) => {
            const match =
              inv.name.toLowerCase().includes(itemName.toLowerCase()) ||
              itemName.toLowerCase().includes(inv.name.toLowerCase()) ||
              (itemName.toLowerCase().includes("chai") && inv.name.toLowerCase().includes("chai")) ||
              (itemName.toLowerCase().includes("doodh") && inv.name.toLowerCase().includes("doodh")) ||
              (itemName.toLowerCase().includes("biscuit") && inv.name.toLowerCase().includes("biscuit")) ||
              (itemName.toLowerCase().includes("aata") && inv.name.toLowerCase().includes("aata"));

            if (match) {
              updatedName = inv.name;
              const newStock = isAdd ? inv.current_stock + qty : Math.max(0, inv.current_stock - qty);
              return { ...inv, current_stock: newStock };
            }
            return inv;
          });

          setInventory(updated);
          saveStoredInventory(updated);

          const reply = isAdd
            ? `${updatedName} me +${qty} stock add kar diya gaya.`
            : `${updatedName} se -${qty} stock kam kar diya gaya.`;

          setFeedbackMessage({ text: reply, type: "success" });
          vocalize(reply);
          setIsProcessing(false);
          return;
        }

        if (data.needs_clarification || !data.transactions || data.transactions.length === 0) {
          const clarMsg = data.clarification_question || "Kitne rupaye mile ya kharcha hua? Dobara boliye.";
          setFeedbackMessage({ text: clarMsg, type: "warning" });
          setIsProcessing(false);
          // Automatically reopen mic after Khatavani finishes asking the clarifying question
          vocalize(clarMsg, () => {
            setTimeout(() => {
              startListeningRef.current?.();
            }, 300);
          });
          return;
        }

        const extracted = data.transactions[0];
        setDraft(extracted);
        const announce = `${extracted.type === "sale" ? "Bikri" : "Kharcha"}: ${extracted.item_or_service || "Item"}, ₹${extracted.amount}. Bolein 'Haan, save karo'`;
        setFeedbackMessage({
          text: `Check karein: ${extracted.item_or_service} - ₹${extracted.amount}`,
          type: "info",
        });
        setIsProcessing(false);
        // Automatically reopen mic after announcing confirmation so user can say "Haan save karo"
        vocalize(announce, () => {
          setTimeout(() => {
            startListeningRef.current?.();
          }, 400);
        });
      } catch (err) {
        console.error("Error processing voice input:", err);
        const errMsg = "Voice samajh nahi aayi. Kripya dobara bolein.";
        setFeedbackMessage({ text: errMsg, type: "warning" });
        vocalize(errMsg);
      } finally {
        setIsProcessing(false);
      }
    },
    [draft, transactions, inventory, handleSaveDraft, handleCancelDraft, vocalize]
  );

  const {
    isListening,
    transcript,
    interimTranscript,
    audioLevel,
    startListening,
    stopListening,
    isSupported,
  } = useSpeechRecognition({
    lang: selectedLang,
    onResult: (finalText) => {
      processVoiceResult(finalText);
    },
    onError: (errText) => {
      setFeedbackMessage({
        text: errText || "Voice input me samasya aayi. Dobara mic dabayein.",
        type: "warning",
      });
    },
  });

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleToggleListen = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      startListening();
    }
  };

  const handleResetDemo = () => {
    resetToDemoData();
    setTransactions(getStoredTransactions());
    setInventory(getStoredInventory());
    setDraft(null);
    setFeedbackMessage({ text: "Demo data reset ho gaya.", type: "info" });
    vocalize("Demo data reset ho gaya.");
  };

  const handleDeleteTx = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    saveStoredTransactions(updated);
  };

  const handleAddStock = (itemId: string, qty: number) => {
    const updated = inventory.map((item) =>
      item.id === itemId ? { ...item, current_stock: item.current_stock + qty } : item
    );
    setInventory(updated);
    saveStoredInventory(updated);
    setFeedbackMessage({ text: `Stock +${qty} update hua.`, type: "success" });
  };

  const handleVoiceReadSummary = () => {
    const reply = `Aaj ki summary: Total sale ₹${summary.totalSales}, Kharcha ₹${summary.totalExpenses}, Net munafa ₹${summary.profit}.`;
    vocalize(reply);
    setFeedbackMessage({ text: reply, type: "info" });
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans pb-16 antialiased">
      {/* Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-zinc-200">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <h1 className="font-semibold text-base tracking-tight text-zinc-900">
              Khatavani
            </h1>
            <span className="text-[11px] font-mono text-zinc-400">
              खातावानी
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Language Selector */}
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg px-2 py-1 outline-none transition-colors cursor-pointer"
            >
              <option value="hi-IN">Hindi / Hinglish (हिंदी)</option>
              <option value="en-IN">Indian English</option>
              <option value="en-US">English (US)</option>
              <option value="gu-IN">Gujarati (ગુજરાતી)</option>
            </select>

            <button
              onClick={() => {
                if (audioFeedbackEnabled) stopSpeaking();
                setAudioFeedbackEnabled(!audioFeedbackEnabled);
              }}
              title={audioFeedbackEnabled ? "Audio on" : "Audio muted"}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
            >
              {audioFeedbackEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsManualModalOpen(true)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-700 hover:bg-zinc-100 border border-zinc-200 flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manual</span>
            </button>

            <button
              onClick={handleResetDemo}
              title="Reset Demo Data"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {!isSupported && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
            Is browser me Web Speech API direct support nahi hai. Chrome browser use karein ya manual entry karein.
          </div>
        )}

        {feedbackMessage && (
          <div
            className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
              feedbackMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : feedbackMessage.type === "warning"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-zinc-100 border-zinc-200 text-zinc-900"
            }`}
          >
            <span>{feedbackMessage.text}</span>
            <button
              onClick={() => setFeedbackMessage(null)}
              className="text-zinc-400 hover:text-zinc-600 ml-2"
            >
              ✕
            </button>
          </div>
        )}

        {/* 1. Unslop Central Voice Hero */}
        <VoiceHero
          isListening={isListening}
          isProcessing={isProcessing}
          isSpeaking={isSpeaking}
          audioLevel={audioLevel}
          onToggleListen={handleToggleListen}
          interimTranscript={interimTranscript}
          transcript={transcript || lastTranscript}
          onQuickSimulate={(text) => processVoiceResult(text)}
        />

        {/* 2. Confirmation Card */}
        {draft && (
          <ConfirmationCard
            draft={draft}
            onUpdateDraft={(updated) => setDraft((prev) => (prev ? { ...prev, ...updated } : null))}
            onSave={handleSaveDraft}
            onCancel={handleCancelDraft}
            rawTranscript={lastTranscript}
            source={draftSource}
          />
        )}

        {/* 3. Daily Summary */}
        <DailySummaryCards
          summary={summary}
          onVoiceReadSummary={handleVoiceReadSummary}
        />

        {/* 4. Inventory */}
        <InventoryAlerts
          inventory={inventory}
          onAddStock={handleAddStock}
        />

        {/* 5. History */}
        <TransactionHistory
          transactions={transactions}
          onDeleteTransaction={handleDeleteTx}
        />

        {/* 6. Guide */}
        <HowItWorksGuide />
      </main>

      <ManualEntryModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSaveManual={(manualTx) => {
          setDraft(manualTx);
          setDraftSource("manual");
        }}
      />
    </div>
  );
}
