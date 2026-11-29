import { InventoryItem, Transaction, DailySummary } from "@/types";
import { INITIAL_INVENTORY, getInitialTransactions } from "./demoData";

const STORAGE_KEYS = {
  TRANSACTIONS: "khatavani_transactions_v1",
  INVENTORY: "khatavani_inventory_v1",
};

export const getStoredTransactions = (): Transaction[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (!raw) {
      const initial = getInitialTransactions();
      saveStoredTransactions(initial);
      return initial;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading stored transactions:", err);
    return getInitialTransactions();
  }
};

export const saveStoredTransactions = (transactions: Transaction[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (err) {
    console.error("Error saving transactions:", err);
  }
};

export const getStoredInventory = (): InventoryItem[] => {
  if (typeof window === "undefined") return INITIAL_INVENTORY;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    if (!raw) {
      saveStoredInventory(INITIAL_INVENTORY);
      return INITIAL_INVENTORY;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading stored inventory:", err);
    return INITIAL_INVENTORY;
  }
};

export const saveStoredInventory = (inventory: InventoryItem[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
  } catch (err) {
    console.error("Error saving inventory:", err);
  }
};

export const resetToDemoData = () => {
  if (typeof window === "undefined") return;
  saveStoredInventory(INITIAL_INVENTORY);
  saveStoredTransactions(getInitialTransactions());
};

// Calculate daily summary
export const computeSummary = (transactions: Transaction[], dateStr?: string): DailySummary => {
  const targetDate = dateStr || new Date().toISOString().split("T")[0];
  const filtered = transactions.filter((t) => t.status === "saved" && t.date === targetDate);

  let totalSales = 0;
  let totalExpenses = 0;
  let cashSales = 0;
  let cashExpenses = 0;
  let upiReceived = 0;
  let cardReceived = 0;
  let creditGiven = 0;

  for (const t of filtered) {
    if (t.type === "sale") {
      totalSales += t.amount;
      if (t.payment_mode === "cash") cashSales += t.amount;
      else if (t.payment_mode === "UPI") upiReceived += t.amount;
      else if (t.payment_mode === "card") cardReceived += t.amount;
      else if (t.payment_mode === "credit") creditGiven += t.amount;
    } else if (t.type === "expense") {
      totalExpenses += t.amount;
      if (t.payment_mode === "cash") cashExpenses += t.amount;
    }
  }

  return {
    totalSales,
    totalExpenses,
    netCashPosition: cashSales - cashExpenses,
    cashReceived: cashSales,
    upiReceived,
    cardReceived,
    creditGiven,
    transactionCount: filtered.length,
    profit: totalSales - totalExpenses,
  };
};

// Stock reduction helper: if an item matches inventory, reduce stock
export const updateInventoryForTransaction = (
  inventory: InventoryItem[],
  itemName: string,
  quantityToReduce: number
): { updatedInventory: InventoryItem[]; matchedItem: InventoryItem | null; isLowStock: boolean } => {
  if (!quantityToReduce || quantityToReduce <= 0) {
    return { updatedInventory: inventory, matchedItem: null, isLowStock: false };
  }

  const cleanQuery = itemName.toLowerCase().trim();
  let matchedItem: InventoryItem | null = null;
  let isLowStock = false;

  const updatedInventory = inventory.map((item) => {
    const itemLower = item.name.toLowerCase();
    // Fuzzy match keywords: chai, biscuit, doodh, milk, tea, aata, flour
    const isMatch =
      itemLower.includes(cleanQuery) ||
      cleanQuery.includes(itemLower) ||
      (cleanQuery.includes("chai") && itemLower.includes("chai")) ||
      (cleanQuery.includes("tea") && itemLower.includes("chai")) ||
      (cleanQuery.includes("biscuit") && itemLower.includes("biscuit")) ||
      (cleanQuery.includes("doodh") && itemLower.includes("doodh")) ||
      (cleanQuery.includes("milk") && itemLower.includes("doodh")) ||
      (cleanQuery.includes("aata") && itemLower.includes("aata")) ||
      (cleanQuery.includes("flour") && itemLower.includes("aata"));

    if (isMatch && !matchedItem) {
      const newStock = Math.max(0, item.current_stock - quantityToReduce);
      matchedItem = { ...item, current_stock: newStock };
      isLowStock = newStock <= item.low_stock_threshold;
      return matchedItem;
    }
    return item;
  });

  return { updatedInventory, matchedItem, isLowStock };
};
