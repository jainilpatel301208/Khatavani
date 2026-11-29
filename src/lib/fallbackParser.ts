import { ExtractionResult, ExtractedTransaction, PaymentMode, TransactionType } from "@/types";

// Map Indic Digits (Devanagari, Gujarati, Bengali, etc.) to standard ASCII 0-9
function normalizeIndicDigits(str: string): string {
  const indicDigits: Record<string, string> = {
    // Devanagari Hindi
    "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
    // Gujarati
    "૦": "0", "૧": "1", "૨": "2", "૩": "3", "૪": "4", "૫": "5", "૬": "6", "૭": "7", "૮": "8", "૯": "9",
  };
  return str.replace(/[०-९૦-૯]/g, (char) => indicDigits[char] || char);
}

// Comprehensive Number Word Mappings across English, Hinglish, Hindi Devanagari & Gujarati
const NUMBER_WORDS: Record<string, number> = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, twentyfive: 25, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  hundred: 100, thousand: 1000,

  // Hindi Hinglish
  ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, che: 6, chhah: 6, saat: 7, sat: 7,
  aath: 8, ath: 8, nau: 9, no: 9, das: 10, dus: 10, gyarah: 11, barah: 12, terah: 13, chaudah: 14, pandrah: 15,
  solah: 16, satrah: 17, atharah: 18, unnees: 19, bees: 20, pachees: 25, pachis: 25, tees: 30, tis: 30,
  chalis: 40, pachas: 50, saath: 60, sath: 60, sattar: 70, assi: 80, asi: 80, nabbe: 90,
  sau: 100, so: 100, hazaar: 1000, hazar: 1000, hajar: 1000,

  // Devanagari Hindi
  "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
  "ग्यारह": 11, "बारह": 12, "तेरह": 13, "चौदह": 14, "पंद्रह": 15, "सोलह": 16, "सत्रह": 17, "अठारह": 18, "उन्नीस": 19,
  "बीस": 20, "पच्चीस": 25, "तीस": 30, "चालीस": 40, "पचास": 50, "साठ": 60, "सत्तर": 70, "अस्सी": 80, "नब्बे": 90,
  "सौ": 100, "हज़ार": 1000, "हजार": 1000, "लाख": 100000,

  // Gujarati
  "એક": 1, "બે": 2, "ત્રણ": 3, "ચાર": 4, "પાંચ": 5, "છ": 6, "સાત": 7, "આઠ": 8, "નવ": 9, "દસ": 10,
  "અગિયાર": 11, "બાર": 12, "તેર": 13, "ચૌદ": 14, "પંદર": 15, "સોળ": 16, "સત્તર": 17, "અઢાર": 18, "ઓગણીસ": 19,
  "વીસ": 20, "પચ્ચીસ": 25, "ત્રીસ": 30, "ચાલીસ": 40, "પચાસ": 50, "સાઈઠ": 60, "સિત્તેર": 70, "એંસી": 80, "નેવું": 90,
  "સો": 100, "હજાર": 1000, "લાખ": 100000,
};

function normalizeText(text: string): string {
  const converted = normalizeIndicDigits(text);
  return converted.toLowerCase().trim().replace(/[.,!?;:]/g, "");
}

export function parseNumber(wordOrDigits: string): number | null {
  if (!wordOrDigits) return null;
  const cleaned = wordOrDigits.trim().toLowerCase();
  if (/^\d+(\.\d+)?$/.test(cleaned)) {
    return parseFloat(cleaned);
  }
  if (NUMBER_WORDS[cleaned] !== undefined) {
    return NUMBER_WORDS[cleaned];
  }
  return null;
}

export function parseSpokenInputFallback(rawTranscript: string): ExtractionResult {
  const text = normalizeText(rawTranscript);

  // 1. Check Voice Save Commands (English, Hinglish, Devanagari Hindi, Gujarati)
  const isSaveCmd =
    text.includes("save") ||
    text.includes("seve") ||
    text.includes("सेव") ||
    text.includes("સેવ") ||
    text.includes("સાચવો") ||
    text.includes("હા") ||
    text.includes("हाँ") ||
    text.includes("ha") ||
    text.includes("haan") ||
    text.includes("theek") ||
    text.includes("ઠીક") ||
    text.includes("સાચવી લો") ||
    text.includes("લખી લો") ||
    text.includes("confirm") ||
    text.includes("kar do") ||
    text.includes("daal do") ||
    text.includes("jod do") ||
    text.includes("likh do") ||
    text.includes("rakh do") ||
    text.includes("okay") ||
    text.includes("ok");

  if (isSaveCmd) {
    // Only treat as pure voice command if not a full entry
    if (text.length < 25 && !text.match(/\d{2,}/)) {
      return {
        intent: "voice_command",
        command: "save_draft",
        transactions: [],
        needs_clarification: false,
        clarification_question: null,
        spoken_response: "Theek hai, record save kar diya gaya hai.",
      };
    }
  }

  // Check Cancel Commands
  if (
    text.includes("cancel") ||
    text.includes("कैंसिल") ||
    text.includes("કેન્સલ") ||
    text.includes("રદ") ||
    text.includes("हटाओ") ||
    text.includes("હટાવો") ||
    text.includes("रद्द") ||
    text.includes("discard") ||
    text.includes("hata do") ||
    text.includes("nahi chahiye") ||
    text.includes("નથી જોઈતું")
  ) {
    return {
      intent: "voice_command",
      command: "cancel_draft",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
      spoken_response: "Draft cancel kar diya gaya.",
    };
  }

  // Update Amount command: "amount 400 karo", "price 500", "રકમ 400 કરો"
  const amountCmdMatch = text.match(/(?:amount|price|rupaye|rupees?|रुपये|રૂપિયા|રકમ)\s*(?:ko|to)?\s*(\d+|[a-zA-Z\u0900-\u097F\u0A80-\u0AFF]+)\s*(?:karo|kar do|make|કરો)?/);
  if (amountCmdMatch && (text.includes("karo") || text.includes("make") || text.includes("કરો") || text.startsWith("amount") || text.startsWith("रकम") || text.startsWith("રકમ"))) {
    const val = parseNumber(amountCmdMatch[1]) || parseFloat(amountCmdMatch[1]) || 400;
    return {
      intent: "voice_command",
      command: "update_amount",
      update_value: val,
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
      spoken_response: `Amount badal kar ₹${val} kar diya hai.`,
    };
  }

  // Update Payment command (UPI / Cash / etc.)
  if (text.length < 30 && !text.match(/\d{2,}/)) {
    if (
      text.includes("upi karo") ||
      text.includes("યુપીઆઈ કરો") ||
      text.includes("यूपीआई करो") ||
      (text.includes("upi") && (text.includes("nahi") || text.includes("નથી") || text.includes("नहीं")))
    ) {
      return {
        intent: "voice_command",
        command: "update_payment",
        update_value: "UPI",
        transactions: [],
        needs_clarification: false,
        clarification_question: null,
        spoken_response: "Payment mode UPI kar diya hai.",
      };
    }
    if (
      text.includes("cash karo") ||
      text.includes("રોકડા કરો") ||
      text.includes("कैश करो") ||
      (text.includes("cash") && (text.includes("nahi") || text.includes("નથી") || text.includes("नहीं")))
    ) {
      return {
        intent: "voice_command",
        command: "update_payment",
        update_value: "cash",
        transactions: [],
        needs_clarification: false,
        clarification_question: null,
        spoken_response: "Payment mode Cash kar diya hai.",
      };
    }
  }

  // 2. Stock Add / Stock Reduce commands (English, Hindi, Gujarati)
  if (
    text.includes("stock add") ||
    text.includes("stock badao") ||
    text.includes("stock badhao") ||
    text.includes("add stock") ||
    text.includes("add karo") ||
    text.includes("stock me jodo") ||
    text.includes("स्टॉक जोड़ो") ||
    text.includes("स्टॉक बढ़ाओ") ||
    text.includes("સ્ટોક ઉમેરો") ||
    text.includes("સ્ટોક વધારો") ||
    text.includes("kam ho gaye") ||
    text.includes("kam karo") ||
    text.includes("ઘટાડો") ||
    text.includes("reduce stock")
  ) {
    const isReduce =
      text.includes("kam ho gaye") ||
      text.includes("kam karo") ||
      text.includes("ghatao") ||
      text.includes("घटाओ") ||
      text.includes("ઓછા કરો") ||
      text.includes("ઘટાડો") ||
      text.includes("reduce");

    let detectedItem = "Chai packets";
    if (text.includes("doodh") || text.includes("milk") || text.includes("दूध") || text.includes("દૂધ")) detectedItem = "Doodh packets";
    else if (text.includes("biscuit") || text.includes("बिस्कुट") || text.includes("બિસ્કિટ")) detectedItem = "Biscuits";
    else if (text.includes("aata") || text.includes("flour") || text.includes("atta") || text.includes("आटा") || text.includes("લોટ")) detectedItem = "Aata";

    const qtyMatch = text.match(/(\d+|ek|do|teen|char|paanch|panch|che|saat|aath|nau|das|bees|tees|pachas|એક|બે|ત્રણ|ચાર|પાંચ|છ|સાત|આઠ|નવ|દસ|एक|दो|तीन|चार|पांच|छह|सात|आठ|नौ|दस)/);
    const qty = qtyMatch ? parseNumber(qtyMatch[1]) || 5 : 5;

    return {
      intent: "update_stock",
      stock_item: detectedItem,
      stock_quantity: qty,
      stock_action: isReduce ? "reduce" : "add",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
      spoken_response: `${detectedItem} ka stock ${qty} ${isReduce ? "kam" : "add"} kar diya hai.`,
    };
  }

  // 3. Summary Queries (Bilingual & Trilingual: English, Hindi, Gujarati)
  if (
    text.includes("total sale") ||
    text.includes("total sales") ||
    text.includes("kitni sale") ||
    text.includes("બિક્રી") ||
    text.includes("બિક્રી કેટલી") ||
    text.includes("વેચાણ") ||
    text.includes("बिक्री") ||
    text.includes("कुल बिक्री") ||
    text.includes("કુલ વેચાણ")
  ) {
    return {
      intent: "query_summary",
      query_type: "total_sales",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
    };
  }
  if (
    text.includes("profit") ||
    text.includes("munafa") ||
    text.includes("kamai") ||
    text.includes("मुनाफा") ||
    text.includes("નફો") ||
    text.includes("કમાણી")
  ) {
    return {
      intent: "query_summary",
      query_type: "today_profit",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
    };
  }
  if (
    text.includes("cash aaya") ||
    text.includes("kitna cash") ||
    text.includes("cash received") ||
    text.includes("કેટલા રોકડા") ||
    text.includes("રોકડ કેટલી") ||
    text.includes("नगद कितना")
  ) {
    return {
      intent: "query_summary",
      query_type: "cash_received",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
    };
  }
  if (
    text.includes("upi aaya") ||
    text.includes("kitna upi") ||
    text.includes("online received") ||
    text.includes("યુપીઆઈ કેટલું") ||
    text.includes("यूपीआई कितना")
  ) {
    return {
      intent: "query_summary",
      query_type: "upi_received",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
    };
  }
  if (
    text.includes("stock kam") ||
    text.includes("low stock") ||
    text.includes("item kam") ||
    text.includes("ઓછો સ્ટોક") ||
    text.includes("સ્ટોક ઓછો") ||
    text.includes("कम स्टॉक")
  ) {
    return {
      intent: "query_summary",
      query_type: "low_stock",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
    };
  }
  if (
    text.includes("summary") ||
    text.includes("hisab") ||
    text.includes("hisaab") ||
    text.includes("रिपोर्ट") ||
    text.includes("હિસાબ") ||
    text.includes("સરવૈયું")
  ) {
    return {
      intent: "query_summary",
      query_type: "full_summary",
      transactions: [],
      needs_clarification: false,
      clarification_question: null,
    };
  }

  // 4. Universal Transaction Extraction (Sales & Expenses in English, Hinglish, Hindi, Gujarati)
  const isExpense =
    text.includes("kharide") ||
    text.includes("kharida") ||
    text.includes("kharcha") ||
    text.includes("diye") ||
    text.includes("bhara") ||
    text.includes("bought") ||
    text.includes("buy") ||
    text.includes("expense") ||
    text.includes("paid") ||
    text.includes("purchased") ||
    text.includes("खरीदा") ||
    text.includes("खरीदे") ||
    text.includes("खर्च") ||
    text.includes("खर्चा") ||
    text.includes("ખરીદ્યા") ||
    text.includes("ખરીદ્યું") ||
    text.includes("ખર્ચ") ||
    text.includes("આપ્યા");

  const txType: TransactionType = isExpense ? "expense" : "sale";

  // Payment Mode Extraction
  let paymentMode: PaymentMode = "cash"; // default
  if (
    text.includes("upi") ||
    text.includes("gpay") ||
    text.includes("phonepe") ||
    text.includes("paytm") ||
    text.includes("online") ||
    text.includes("यूपीआई") ||
    text.includes("યુપીઆઈ")
  ) {
    paymentMode = "UPI";
  } else if (
    text.includes("credit") ||
    text.includes("udhaar") ||
    text.includes("baaki") ||
    text.includes("khata") ||
    text.includes("उधार") ||
    text.includes("બાકી") ||
    text.includes("ઉધાર")
  ) {
    paymentMode = "credit";
  } else if (
    text.includes("card") ||
    text.includes("debit") ||
    text.includes("कार्ड") ||
    text.includes("કાર્ડ")
  ) {
    paymentMode = "card";
  } else if (
    text.includes("cash") ||
    text.includes("nagad") ||
    text.includes("rokda") ||
    text.includes("नगद") ||
    text.includes("રોકડ") ||
    text.includes("રોકડા") ||
    text.includes("कैश") ||
    text.includes("કેશ")
  ) {
    paymentMode = "cash";
  }

  // Amount Extraction
  let amount: number | null = null;

  // Patterns like "350 rupees", "rs 350", "₹350", "350 rupaye", "350 cash", "350 રૂપિયા", "350 રોકડા"
  const amountWithWord =
    text.match(/(\d+(?:\.\d+)?)\s*(?:rupaye|rupay|rs|inr|rupees?|रुपये|रूपए|रु|રૂપિયા|રૂ|રોકડા|કેશ|कैश)/) ||
    text.match(/(?:rupaye|rupay|rs|inr|rupees?|रुपये|रूपए|रु|રૂપિયા|રૂ|₹)\s*(\d+(?:\.\d+)?)/) ||
    text.match(/(\d+)\s*(?:cash|upi|online|card)/) ||
    text.match(/for\s*(\d+)/);

  if (amountWithWord) {
    amount = parseFloat(amountWithWord[1]);
  } else {
    // If multiple numbers are in text, quantity is usually the first small number and amount is the larger number
    const allNumbers = text.match(/\b\d+(\.\d+)?\b/g)?.map(Number) || [];
    if (allNumbers.length >= 2) {
      amount = Math.max(...allNumbers);
    } else if (allNumbers.length === 1) {
      amount = allNumbers[0];
    } else {
      // Look for written number words in Hindi / Gujarati like "paanch sau", "પાંચસો"
      for (const [w, val] of Object.entries(NUMBER_WORDS)) {
        if (text.includes(w) && val >= 50) {
          amount = val;
          break;
        }
      }
    }
  }

  if (!amount || isNaN(amount) || amount <= 0) {
    return {
      intent: "record_transaction",
      transactions: [],
      needs_clarification: true,
      clarification_question: "Kitne rupaye ka transaction hua? (Amount bolein ya likhein)",
    };
  }

  // Quantity & Unit extraction
  let quantity: number | null = null;
  let unit: string | null = null;

  const qtyMatch = text.match(
    /(\d+|[a-zA-Z\u0900-\u097F\u0A80-\u0AFF]+)\s*(packets?|pkts?|kg|kilos?|grams?|gm|pieces?|pcs|liters?|litres?|cups?|plates?|पैकेट|किलो|લિટર|પેકેટ|કિલો|નંગ)\b/i
  );
  if (qtyMatch) {
    const rawVal = qtyMatch[1].trim().toLowerCase();
    const parsed = parseNumber(rawVal) || (/^\d+$/.test(rawVal) ? parseFloat(rawVal) : null);
    if (parsed) {
      quantity = parsed;
      unit = qtyMatch[2].toLowerCase();
      if (unit.startsWith("packet") || unit.startsWith("pkt") || unit === "पैकेट" || unit === "પેકેટ") unit = "packet";
      else if (unit.startsWith("kilo") || unit === "kg" || unit === "किलो" || unit === "કિલો") unit = "kg";
      else if (unit.startsWith("piece") || unit.startsWith("pc") || unit === "નંગ") unit = "piece";
      else if (unit.startsWith("liter") || unit.startsWith("litre") || unit === "લિટર") unit = "liter";
    }
  } else {
    // If first number is different from amount, treat it as quantity
    const numbers = text.match(/\b\d+(\.\d+)?\b/g)?.map(Number) || [];
    if (numbers.length >= 2 && numbers[0] !== amount) {
      quantity = numbers[0];
    }
  }

  // Item extraction (English, Hindi, Gujarati)
  let itemOrService = "General Item";
  if (text.includes("chai") || text.includes("tea") || text.includes("चाय") || text.includes("ચા")) {
    itemOrService = "Chai packets";
    if (!unit) unit = "packet";
  } else if (text.includes("biscuit") || text.includes("biscuits") || text.includes("बिस्कुट") || text.includes("બિસ્કિટ") || text.includes("બિસ્કુટ")) {
    itemOrService = "Biscuits";
    if (!unit) unit = "packet";
  } else if (text.includes("doodh") || text.includes("milk") || text.includes("दूध") || text.includes("દૂધ")) {
    itemOrService = "Doodh packets";
    if (!unit) unit = "packet";
  } else if (text.includes("aata") || text.includes("flour") || text.includes("atta") || text.includes("आटा") || text.includes("લોટ")) {
    itemOrService = "Aata";
    if (!unit) unit = "kg";
  } else if (text.includes("haircut") || text.includes("shave") || text.includes("facial") || text.includes("કટીંગ")) {
    itemOrService = "Salon Service";
    unit = "service";
  } else if (text.includes("silai") || text.includes("suit") || text.includes("tailor") || text.includes("સિલાઈ")) {
    itemOrService = "Tailoring Service";
    unit = "service";
  } else if (text.includes("tuition") || text.includes("fees") || text.includes("class") || text.includes("ટ્યુશન")) {
    itemOrService = "Tuition Fees";
    unit = "month";
  } else {
    // Clean string to extract custom item name across Hindi / Gujarati / English
    let clean = text;
    clean = clean.replace(
      /\b(aaj|kal|today|yesterday|sold|beche|becha|kharide|kharida|bought|diye|paid|rupaye|rupay|rupees?|rs|cash|upi|card|online|se|me|mein|ko|ka|ki|ke|in|by|for|આજે|કાલે|રૂપિયા|વેચી|વેચ્યા|ખરીદ્યા|ખરીદ્યું|રોકડ|રોકડા|કેશ|पैकेट|પેકેટ|किलो|કિલો)\b/gi,
      ""
    );
    clean = clean.replace(/\b\d+(\.\d+)?\b/g, "");
    clean = clean.trim().replace(/\s+/g, " ");
    if (clean.length >= 2) {
      itemOrService = clean.charAt(0).toUpperCase() + clean.slice(1);
    }
  }

  // Customer name extraction
  let customerName: string | null = null;
  const custMatch =
    text.match(/(?:to|from|ko|se|ને|પાસેથી)\s+([a-zA-Z\u0900-\u097F\u0A80-\u0AFF]+(?:\s*ji|\s*ભાઈ|\s*શેઠ)?)/i) ||
    text.match(/([a-zA-Z\u0900-\u097F\u0A80-\u0AFF]+(?:\s*ji|\s*ભાઈ|\s*શેઠ)?)\s*(?:ko|se|ને)/i);

  if (
    custMatch &&
    !["aaj", "kal", "cash", "upi", "doodh", "chai", "aata", "card", "આજે", "કાલે"].includes(
      custMatch[1].toLowerCase()
    )
  ) {
    customerName = custMatch[1].trim();
  }

  const isYesterday = text.includes("kal") || text.includes("yesterday") || text.includes("કાલે") || text.includes("कल");

  const transaction: ExtractedTransaction = {
    type: txType,
    item_or_service: itemOrService,
    quantity: quantity,
    unit: unit,
    amount: amount,
    payment_mode: paymentMode,
    customer_name: customerName,
    date: isYesterday ? "yesterday" : "today",
    confidence: 0.95,
    needs_clarification: false,
    clarification_question: null,
  };

  return {
    intent: "record_transaction",
    transactions: [transaction],
    needs_clarification: false,
    clarification_question: null,
  };
}
