import React, { useState } from "react";
import { X } from "lucide-react";
import { TransactionType, PaymentMode, ExtractedTransaction } from "@/types";

interface ManualEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveManual: (tx: ExtractedTransaction) => void;
  initialType?: TransactionType;
}

export const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  isOpen,
  onClose,
  onSaveManual,
  initialType = "sale",
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [itemOrService, setItemOrService] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [unit, setUnit] = useState("packet");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cash");
  const [customerName, setCustomerName] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) return;

    onSaveManual({
      type,
      item_or_service: itemOrService.trim() || (type === "sale" ? "General Sale" : "General Expense"),
      amount: numAmount,
      quantity: quantity ? parseFloat(quantity) : null,
      unit: unit || null,
      payment_mode: paymentMode,
      customer_name: customerName.trim() || null,
      date: "today",
      confidence: 1.0,
      needs_clarification: false,
      clarification_question: null,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl w-full max-w-sm p-5 border border-zinc-200 shadow-lg">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-100 mb-3">
          <h3 className="text-sm font-semibold text-zinc-900">
            Manual Entry
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType("sale")}
                className={`py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  type === "sale"
                    ? "bg-zinc-900 text-white border-zinc-900"
                    : "bg-white text-zinc-700 border-zinc-200"
                }`}
              >
                Sale
              </button>
              <button
                type="button"
                onClick={() => setType("expense")}
                className={`py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  type === "expense"
                    ? "bg-zinc-900 text-white border-zinc-900"
                    : "bg-white text-zinc-700 border-zinc-200"
                }`}
              >
                Expense
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Amount (₹) *
            </label>
            <input
              type="number"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 350"
              className="w-full px-3 py-1.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Item or Service
            </label>
            <input
              type="text"
              value={itemOrService}
              onChange={(e) => setItemOrService(e.target.value)}
              placeholder="e.g. Chai packets"
              className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Qty
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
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
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="packet, kg"
                className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Payment Mode
            </label>
            <div className="grid grid-cols-4 gap-1">
              {(["cash", "UPI", "card", "credit"] as PaymentMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                    paymentMode === mode
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-white text-zinc-700 border-zinc-200"
                  }`}
                >
                  {mode === "credit" ? "Udhaar" : mode.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Customer (Optional)
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Sharma ji"
              className="w-full px-3 py-1.5 text-xs text-zinc-900 bg-white border border-zinc-200 rounded-lg focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors"
            >
              Record Save Karein
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
