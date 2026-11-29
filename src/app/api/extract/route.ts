import { NextRequest, NextResponse } from "next/server";
import { parseSpokenInputFallback } from "@/lib/fallbackParser";
import { ExtractionResult } from "@/types";

const SYSTEM_PROMPT = `You are an information-extraction engine for an Indian small-business voice ledger.

Your job is to convert a spoken business entry into structured JSON.

Rules:
1. Identify whether each entry is a sale or an expense.
2. Extract item or service, quantity, unit, amount, payment mode, customer name, and date if mentioned.
3. Use null for missing information. Never invent values.
4. Convert spoken numbers into numeric values.
5. Treat “becha,” “bik gaya,” “sale,” and similar phrases as a sale.
6. Treat “kharida,” “kharcha,” “purchase,” and similar phrases as an expense.
7. Recognize cash, UPI, card, and credit/udhaar as payment modes.
8. If multiple transactions are spoken, return multiple objects in the transactions array.
9. If the amount, item, or transaction type is unclear, set needs_clarification to true and write one short clarifying question in simple Hinglish.
10. Return only valid JSON. No explanation, no markdown, no extra text.

Also recognize voice navigation commands, stock updates, or queries if spoken:
- If user wants to add or reduce stock (e.g. "chai 10 packet stock add karo", "5 packet doodh stock add karo", "doodh ke 2 packet kam ho gaye"):
  output "intent": "update_stock", "stock_item": string, "stock_quantity": number, "stock_action": "add" | "reduce".
- If the user says a voice command like "Haan, save karo" or "cancel karo" or "amount 400 karo" or "cash nahi, UPI karo", output "intent": "voice_command" with command and update_value.
- If the user asks summary queries like "Aaj ki total sale kya hai?" or "Aaj ka profit kya hai?" or "Kaunsa stock kam hai?" or "Aaj ki summary sunao", output "intent": "query_summary" with query_type.
- Otherwise output "intent": "record_transaction".

JSON schema:
{
  "intent": "record_transaction" | "query_summary" | "voice_command" | "update_stock" | "unknown",
  "command": "save_draft" | "cancel_draft" | "update_amount" | "update_payment" | null,
  "update_value": string | number | null,
  "stock_item": string | null,
  "stock_quantity": number | null,
  "stock_action": "add" | "reduce" | null,
  "query_type": "total_sales" | "today_profit" | "low_stock" | "full_summary" | "cash_received" | "upi_received" | null,
  "transactions": [
    {
      "type": "sale" | "expense",
      "item_or_service": string | null,
      "quantity": number | null,
      "unit": string | null,
      "amount": number | null,
      "payment_mode": "cash" | "UPI" | "card" | "credit" | "unknown",
      "customer_name": string | null,
      "date": "today" | "yesterday" | string | null,
      "confidence": number,
      "needs_clarification": boolean,
      "clarification_question": string | null
    }
  ],
  "needs_clarification": boolean,
  "clarification_question": string | null
}`;

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json();

    if (!transcript || typeof transcript !== "string" || !transcript.trim()) {
      return NextResponse.json(
        {
          intent: "unknown",
          transactions: [],
          needs_clarification: true,
          clarification_question: "Boliye, aaj kya bikri ya kharcha hua?",
        },
        { status: 400 }
      );
    }

    const apiKey =
      process.env.OPENAI_API_KEY ||
      process.env.GROQ_API_KEY ||
      process.env.GEMINI_API_KEY;
    const apiBase =
      process.env.OPENAI_BASE_URL ||
      (process.env.GROQ_API_KEY ? "https://api.groq.com/openai/v1" : "https://api.openai.com/v1");

    // If no API key configured, use built-in rule-based fallback parser seamlessly
    if (!apiKey) {
      console.log("No LLM API key provided. Using robust fallback rule-based parser.");
      const fallbackResult = parseSpokenInputFallback(transcript);
      return NextResponse.json({ ...fallbackResult, source: "fallback-parser" });
    }

    // Call OpenAI-compatible LLM endpoint
    try {
      const response = await fetch(`${apiBase}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.LLM_MODEL || "gpt-3.5-turbo",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Transcript: "${transcript}"` },
          ],
          response_format: { type: "json_object" },
          temperature: 0.1,
        }),
      });

      if (!response.ok) {
        console.warn(`LLM API returned status ${response.status}. Falling back to rule-based parser.`);
        const fallbackResult = parseSpokenInputFallback(transcript);
        return NextResponse.json({ ...fallbackResult, source: "fallback-parser" });
      }

      const data = await response.json();
      const rawContent = data.choices?.[0]?.message?.content?.trim();

      if (!rawContent) {
        throw new Error("Empty response from LLM");
      }

      const parsed: ExtractionResult = JSON.parse(rawContent);
      return NextResponse.json({
        intent: parsed.intent || "record_transaction",
        command: parsed.command || null,
        update_value: parsed.update_value || null,
        stock_item: parsed.stock_item || null,
        stock_quantity: parsed.stock_quantity || null,
        stock_action: parsed.stock_action || null,
        query_type: parsed.query_type || null,
        transactions: parsed.transactions || [],
        needs_clarification: !!parsed.needs_clarification,
        clarification_question: parsed.clarification_question || null,
        source: "llm",
      });
    } catch (llmErr) {
      console.warn("LLM API call error, falling back to rule-based parser:", llmErr);
      const fallbackResult = parseSpokenInputFallback(transcript);
      return NextResponse.json({ ...fallbackResult, source: "fallback-parser" });
    }
  } catch (err: unknown) {
    console.error("API error in /api/extract:", err);
    return NextResponse.json(
      {
        intent: "unknown",
        transactions: [],
        needs_clarification: true,
        clarification_question: "Voice samajh nahi aayi. Kripya dobara boliye ya manually entry karein.",
      },
      { status: 500 }
    );
  }
}
