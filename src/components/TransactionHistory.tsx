import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { Transaction } from "@/types";

interface TransactionHistoryProps {
  transactions: Transaction[];
  onDeleteTransaction?: (id: string) => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  onDeleteTransaction,
}) => {
  const [filterPeriod, setFilterPeriod] = useState<"today" | "week" | "all">("today");
  const [filterType, setFilterType] = useState<"all" | "sale" | "expense">("all");

  const todayStr = new Date().toISOString().split("T")[0];
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const filtered = transactions.filter((tx) => {
    if (filterPeriod === "today" && tx.date !== todayStr) return false;
    if (filterPeriod === "week" && tx.date < oneWeekAgo) return false;
    if (filterType !== "all" && tx.type !== filterType) return false;
    return true;
  });

  return (
    <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
        <div>
          <h3 className="text-xs sm:text-sm font-semibold text-zinc-900">
            Khatavani Entries
          </h3>
          <p className="text-[11px] text-zinc-500">
            {filtered.length} entries
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-zinc-100 p-0.5 rounded-lg text-xs font-medium">
            <button
              onClick={() => setFilterPeriod("today")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPeriod === "today" ? "bg-white text-zinc-900 shadow-2xs" : "text-zinc-600"
              }`}
            >
              Aaj
            </button>
            <button
              onClick={() => setFilterPeriod("week")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPeriod === "week" ? "bg-white text-zinc-900 shadow-2xs" : "text-zinc-600"
              }`}
            >
              Hafte
            </button>
            <button
              onClick={() => setFilterPeriod("all")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPeriod === "all" ? "bg-white text-zinc-900 shadow-2xs" : "text-zinc-600"
              }`}
            >
              Sab
            </button>
          </div>

          <div className="flex items-center bg-zinc-100 p-0.5 rounded-lg text-xs font-medium">
            <button
              onClick={() => setFilterType("all")}
              className={`px-2 py-1 rounded-md transition-colors ${
                filterType === "all" ? "bg-white text-zinc-900 shadow-2xs" : "text-zinc-600"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType("sale")}
              className={`px-2 py-1 rounded-md transition-colors ${
                filterType === "sale" ? "bg-white text-zinc-900 shadow-2xs" : "text-zinc-600"
              }`}
            >
              Sales
            </button>
            <button
              onClick={() => setFilterType("expense")}
              className={`px-2 py-1 rounded-md transition-colors ${
                filterType === "expense" ? "bg-white text-zinc-900 shadow-2xs" : "text-zinc-600"
              }`}
            >
              Expense
            </button>
          </div>
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-zinc-100 mt-1">
        {filtered.length === 0 ? (
          <div className="text-center py-6 text-zinc-400 text-xs">
            Koi entry nahi mili.
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.id}
              className="py-2.5 flex items-center justify-between hover:bg-zinc-50 px-2 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded border ${
                    tx.type === "sale"
                      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                      : "text-zinc-700 bg-zinc-100 border-zinc-200"
                  }`}
                >
                  {tx.type}
                </span>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-zinc-900 text-xs sm:text-sm">
                      {tx.item_or_service}
                    </span>
                    {tx.quantity && (
                      <span className="text-[11px] text-zinc-500 font-mono">
                        ({tx.quantity} {tx.unit || ""})
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                    <span className="font-medium text-zinc-600 uppercase font-mono text-[10px]">
                      {tx.payment_mode}
                    </span>
                    {tx.customer_name && (
                      <span>• {tx.customer_name}</span>
                    )}
                    <span>
                      • {new Date(tx.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={`font-semibold text-sm tabular-nums text-right ${
                    tx.type === "sale" ? "text-zinc-900" : "text-zinc-600"
                  }`}
                >
                  {tx.type === "sale" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                </div>

                {onDeleteTransaction && (
                  <button
                    onClick={() => onDeleteTransaction(tx.id)}
                    title="Delete"
                    className="p-1 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
