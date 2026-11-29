export type TransactionType = "sale" | "expense";

export type PaymentMode = "cash" | "UPI" | "card" | "credit" | "unknown";

export type TransactionStatus = "draft" | "saved";

export interface Transaction {
  id: string;
  type: TransactionType;
  item_or_service: string;
  quantity: number | null;
  unit: string | null; // e.g. "packet", "kg", "piece", "liter", "cup"
  amount: number;
  payment_mode: PaymentMode;
  customer_name: string | null;
  date: string; // ISO date string (YYYY-MM-DD)
  created_at: string; // ISO timestamp
  raw_transcript: string;
  confidence: number; // 0 to 1
  status: TransactionStatus;
}

export interface InventoryItem {
  id: string;
  name: string;
  current_stock: number;
  low_stock_threshold: number;
  unit: string;
}

export interface ExtractedTransaction {
  type: TransactionType;
  item_or_service: string;
  quantity: number | null;
  unit: string | null;
  amount: number;
  payment_mode: PaymentMode;
  customer_name: string | null;
  date: string; // "today", "yesterday", or ISO string
  confidence: number;
  needs_clarification?: boolean;
  clarification_question?: string | null;
  stock_reduction?: number | null;
}

export interface ExtractionResult {
  intent: "record_transaction" | "query_summary" | "voice_command" | "update_stock" | "unknown";
  command?: "save_draft" | "cancel_draft" | "update_amount" | "update_payment" | null;
  update_value?: string | number | null;
  stock_item?: string | null;
  stock_quantity?: number | null;
  stock_action?: "add" | "reduce" | null;
  query_type?: "total_sales" | "today_profit" | "low_stock" | "full_summary" | "cash_received" | "upi_received" | null;
  transactions: ExtractedTransaction[];
  needs_clarification: boolean;
  clarification_question: string | null;
  spoken_response?: string | null;
}

export interface DailySummary {
  totalSales: number;
  totalExpenses: number;
  netCashPosition: number; // Cash sales - Cash expenses
  cashReceived: number;
  upiReceived: number;
  cardReceived: number;
  creditGiven: number;
  transactionCount: number;
  profit: number; // totalSales - totalExpenses
}
