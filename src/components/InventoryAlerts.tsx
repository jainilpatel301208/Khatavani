import React from "react";
import { Plus } from "lucide-react";
import { InventoryItem } from "@/types";

interface InventoryAlertsProps {
  inventory: InventoryItem[];
  onAddStock?: (itemId: string, amount: number) => void;
}

export const InventoryAlerts: React.FC<InventoryAlertsProps> = ({
  inventory,
  onAddStock,
}) => {
  const lowStockItems = inventory.filter(
    (item) => item.current_stock <= item.low_stock_threshold
  );

  return (
    <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-2xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-zinc-900 text-xs sm:text-sm">
          Inventory & Stock
        </h3>
        {lowStockItems.length > 0 ? (
          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
            {lowStockItems.length} low stock
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded text-[11px] font-medium text-zinc-500">
            Stock normal
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {inventory.map((item) => {
          const isLow = item.current_stock <= item.low_stock_threshold;
          return (
            <div
              key={item.id}
              className={`p-3 rounded-xl border transition-colors ${
                isLow
                  ? "bg-amber-50/50 border-amber-200"
                  : "bg-zinc-50 border-zinc-200/70"
              }`}
            >
              <div className="text-xs font-medium text-zinc-800 truncate">
                {item.name}
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-base font-semibold text-zinc-900 tabular-nums">
                  {item.current_stock}
                </span>
                <span className="text-[11px] text-zinc-500">{item.unit}</span>
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">
                Limit: {item.low_stock_threshold} {item.unit}
              </div>
              {onAddStock && (
                <button
                  onClick={() => onAddStock(item.id, 5)}
                  className="mt-2 w-full py-1 text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-md flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="w-3 h-3 text-zinc-400" />
                  +5 {item.unit}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
