import React from "react";
import { DailySummary } from "@/types";

interface DailySummaryCardsProps {
  summary: DailySummary;
  onVoiceReadSummary?: () => void;
}

export const DailySummaryCards: React.FC<DailySummaryCardsProps> = ({
  summary,
  onVoiceReadSummary,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">
            Aaj Ka Hisab
          </h3>
          <p className="text-xs text-zinc-500">Live updated daily ledger</p>
        </div>
        {onVoiceReadSummary && (
          <button
            onClick={onVoiceReadSummary}
            className="text-xs font-medium px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200 transition-colors"
          >
            Awaaz me suno
          </button>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-white p-3.5 rounded-xl border border-zinc-200/90 shadow-2xs">
          <div className="text-[11px] font-medium text-zinc-500">Total Sales</div>
          <div className="text-lg font-semibold text-zinc-900 mt-1 tabular-nums">
            ₹{summary.totalSales.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">
            {summary.transactionCount} entries
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-zinc-200/90 shadow-2xs">
          <div className="text-[11px] font-medium text-zinc-500">Total Expense</div>
          <div className="text-lg font-semibold text-zinc-900 mt-1 tabular-nums">
            ₹{summary.totalExpenses.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Kharcha</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-zinc-200/90 shadow-2xs">
          <div className="text-[11px] font-medium text-zinc-500">Cash Received</div>
          <div className="text-lg font-semibold text-zinc-900 mt-1 tabular-nums">
            ₹{summary.cashReceived.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">
            Net: ₹{summary.netCashPosition.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-zinc-200/90 shadow-2xs">
          <div className="text-[11px] font-medium text-zinc-500">UPI Received</div>
          <div className="text-lg font-semibold text-zinc-900 mt-1 tabular-nums">
            ₹{summary.upiReceived.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Online</div>
        </div>
      </div>

      {/* Net Position strip */}
      <div className="px-4 py-2.5 bg-zinc-100 rounded-xl border border-zinc-200 flex items-center justify-between text-xs">
        <span className="font-medium text-zinc-700">
          Munafa (Bikri - Kharcha):
        </span>
        <span className="font-semibold text-zinc-900 tabular-nums">
          ₹{summary.profit.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
};
