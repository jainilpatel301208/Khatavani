import { InventoryItem, Transaction } from "@/types";

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "inv-1",
    name: "Chai packets",
    current_stock: 25,
    low_stock_threshold: 5,
    unit: "packet",
  },
  {
    id: "inv-2",
    name: "Biscuits",
    current_stock: 40,
    low_stock_threshold: 10,
    unit: "packet",
  },
  {
    id: "inv-3",
    name: "Doodh packets",
    current_stock: 8,
    low_stock_threshold: 10,
    unit: "packet",
  },
  {
    id: "inv-4",
    name: "Aata",
    current_stock: 20,
    low_stock_threshold: 5,
    unit: "kg",
  },
];

export const getInitialTransactions = (): Transaction[] => {
  const today = new Date().toISOString().split("T")[0];
  const now = new Date();

  return [
    {
      id: "tx-demo-1",
      type: "sale",
      item_or_service: "Chai packets",
      quantity: 5,
      unit: "packet",
      amount: 150,
      payment_mode: "cash",
      customer_name: "Sharma ji",
      date: today,
      created_at: new Date(now.getTime() - 3 * 3600 * 1000).toISOString(),
      raw_transcript: "5 packets chai Sharma ji ko di, 150 rupaye cash",
      confidence: 0.98,
      status: "saved",
    },
    {
      id: "tx-demo-2",
      type: "sale",
      item_or_service: "Aata",
      quantity: 10,
      unit: "kg",
      amount: 450,
      payment_mode: "UPI",
      customer_name: null,
      date: today,
      created_at: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(),
      raw_transcript: "10 kg aata becha, 450 rupaye UPI se",
      confidence: 0.95,
      status: "saved",
    },
    {
      id: "tx-demo-3",
      type: "expense",
      item_or_service: "Dukan safai aur chai nasta",
      quantity: 1,
      unit: "service",
      amount: 80,
      payment_mode: "cash",
      customer_name: null,
      date: today,
      created_at: new Date(now.getTime() - 1 * 3600 * 1000).toISOString(),
      raw_transcript: "Dukan safai aur chai nasta kharcha 80 rupaye cash",
      confidence: 0.92,
      status: "saved",
    },
  ];
};
