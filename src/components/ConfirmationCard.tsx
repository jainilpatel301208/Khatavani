import React from "react";
import { Check, X } from "lucide-react";
import { ExtractedTransaction, PaymentMode } from "@/types";

interface ConfirmationCardProps {
  draft: ExtractedTransaction;
  onUpdateDraft: (updated: Partial<ExtractedTransaction>) => void;
  onSave: () => void;
  onCancel: () => void;
  rawTranscript?: string;
  source?: string;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  draft,
  onUpdateDraft,
  onSave,
  onCancel,
  rawTranscript,
}) => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
        <div>
          <h3 className="font-semibold text-zinc-900 text-sm sm:text-base">
            Entry Check Karein
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Bolein &ldquo;Haan, save karo&rdquo; ya Save dabayein
          </p>
        </div>
        <span className="text-xs font-mono font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
          {draft.type === "sale" ? "Bikri" : "Kharcha"}
        </span>
      </div>

      {rawTranscript && (
        <div className="mt-3 px-3 py-2 bg-zinc-50 rounded-lg text-xs text-zinc-600 font-mono">
          &ldquo;{rawTranscript}&rdquo;
        </div>
      )}

      {/* Fields Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
        {/* Type Toggle */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateDraft({ type: "sale" })}
              className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                draft.type === "sale"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
              }`}
            >
              Sale (बिक्री)
            </button>
            <button
              type="button"
              onClick={() => onUpdateDraft({ type: "expense" })}
              className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                draft.type === "expense"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
              }`}
            >
              Expense (खर्चा)
            </button>
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Amount (₹) *
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400 font-medium text-sm">
              ₹
            </span>
            <input
              type="number"
              value={draft.amount || ""}
              onChange={(e) => onUpdateDraft({ amount: parseFloat(e.target.value) || 0 })}
              placeholder="0"
              className="w-full pl-7 pr-3 py-1.5 text-base font-semibold text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Item or Service */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Item / Service
          </label>
          <input
            type="text"
            value={draft.item_or_service ?? ""}
            onChange={(e) => onUpdateDraft({ item_or_service: e.target.value })}
            placeholder="e.g. Chai packets, Aata"
            className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
          />
        </div>

        {/* Qty & Unit */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              value={draft.quantity ?? ""}
              onChange={(e) =>
                onUpdateDraft({
                  quantity: e.target.value === "" ? null : parseFloat(e.target.value),
                })
              }
              placeholder="Optional"
              className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Unit
            </label>
            <input
              type="text"
              value={draft.unit ?? ""}
              onChange={(e) => onUpdateDraft({ unit: e.target.value || null })}
              placeholder="packet, kg"
              className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Payment Mode */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Payment Mode
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {(["cash", "UPI", "card", "credit"] as PaymentMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdateDraft({ payment_mode: mode })}
                className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  draft.payment_mode === mode
                    ? "bg-zinc-900 text-white border-zinc-900"
                    : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                {mode === "credit" ? "Udhaar" : mode.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Customer Name */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Customer / Vendor (Optional)
          </label>
          <input
            type="text"
            value={draft.customer_name ?? ""}
            onChange={(e) => onUpdateDraft({ customer_name: e.target.value || null })}
            placeholder="e.g. Sharma ji"
            className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 pt-3 border-t border-zinc-100 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-zinc-200 text-zinc-600 font-medium text-xs hover:bg-zinc-50 transition-colors flex items-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={!draft.amount || draft.amount <= 0}
          className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check className="w-3.5 h-3.5" />
          Save Karein
        </button>
      </div>
    </div>
  );
};
