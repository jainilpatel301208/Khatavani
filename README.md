# Khatavani (खातावानी) 🎙️📖

> **"Boliye — aaj ki sale ya kharcha record karein"**  
> **Khata + Vaani:** A voice-first daily business ledger app designed specifically for Indian micro-business owners: kirana store owners, tailors, salons, tuition teachers, and small street vendors.

Built for the **Scaler × Wispr Flow “India Runs on Voice” Hackathon**.

---

## 🌟 One-Line Pitch
**Khatavani** replaces complicated accounting apps and paper *bahi-khatas* with natural voice conversations in Hindi, Hinglish, and English—turning spoken sales and expenses into instant, structured ledger entries, inventory updates, and audio business summaries.

---

## 🚩 Problem Statement
Over 60 million micro-business owners in India manage daily bookkeeping either in manual paper diaries (*bahi-khata*) or complex multi-screen mobile apps.
- **High cognitive friction:** Typing product names, item quantities, prices, and customer names on tiny smartphone keyboards during busy rush hours leads to missed or delayed entries.
- **Language & Literacy barrier:** Traditional accounting apps force formal English accounting jargon (Debits, Credits, Accruals) rather than colloquial Hindi/Hinglish terms (*bikri, kharcha, rokda, udhaar, munafa*).
- **No hands-free business intelligence:** An owner standing behind the counter cannot quickly calculate their day's cash vs. UPI breakdown or profit while attending to customers.

---

## 🎯 Target Users
- **Kirana / Grocery Store Owners:** e.g., *"Aaj 12 packets chai beche, 350 rupaye cash"*
- **Tailors & Boutique Owners:** e.g., *"Suit silai ke 800 rupaye mile UPI se"*
- **Salons & Parlors:** e.g., *"Haircut aur facial ke 450 rupaye cash"*
- **Tuition Teachers:** e.g., *"Sharma ji se fees ke 1500 rupaye UPI mile"*
- **Tea Stall / Chaat Vendors:** e.g., *"Doodh ke 2 packet kharide, 120 rupaye cash"*

---

## 🎙️ How Voice Is the Primary Interface
Voice is not just an optional button—it drives the complete end-to-end user journey:
1. **Voice Input:** Tap the central microphone button and speak in natural Hindi, Hinglish, or Indian English.
2. **AI & Speech Understanding:** Transcribes the audio and extracts structured data (transaction type, item, quantity, unit, amount, payment mode, customer).
3. **Voice Correction:** Modify fields on the fly using voice commands, e.g., *"Amount 400 karo"*, *"Cash nahi, UPI karo"*.
4. **Voice Confirmation:** Finalize and save the entry simply by saying *"Haan, save karo"* or discard with *"Cancel karo"*.
5. **Voice Business Intelligence (Spoken Replies):** Ask queries aloud and receive immediate audio spoken answers via Speech Synthesis:
   - *"Aaj ki total sale kya hai?"*
   - *"Aaj kitna cash aaya?"*
   - *"Aaj kitna UPI aaya?"*
   - *"Aaj ka profit kya hai?"*
   - *"Kaunsa item kam ho raha hai?"*
   - *"Aaj ki summary sunao"*

---

## ✨ Key Features
- **Central Voice Hero Interface:** One large high-contrast microphone button with live speech animation and real-time audio waveform feedback.
- **Editable Confirmation Card:** Displays detected fields before saving with 1-tap or voice confirmation.
- **Smart Hindi & Hinglish Parsing:**
  - Handles numbers in words (*"paanch sau"*, *"barah packet"*, *"do kilo"*).
  - Distinguishes sales vs. expenses (*beche, bikri, kharida, kharcha*).
  - Detects payment modes: **Cash, UPI, Card, Credit (Udhaar)**.
- **Dual AI Engine Architecture:**
  - **LLM Mode (OpenAI-compatible):** Uses JSON mode prompt for zero-shot natural language extraction.
  - **Zero-Dependency Fallback Engine:** Built-in rule-based phonetic and keyword parser that works seamlessly offline or without an API key.
- **Automated Inventory Tracking & Low-Stock Alerts:**
  - When an item is sold (e.g. Chai, Doodh, Aata, Biscuits), stock is automatically decremented.
  - Automatic low-stock audio warnings when stock falls below threshold.
- **Real-Time Daily Ledger & KPI Dashboard:**
  - Total Sales
  - Total Expenses
  - Net Cash Position
  - Cash Received vs. UPI Received
  - Net Profit (*Bikri - Kharcha*)
- **Transaction History:** Filterable by **Aaj (Today)**, **Is Hafte (This Week)**, and **Sabhi (All)**, with 1-tap delete.
- **Resilient Fallback Support:** Full manual entry modal and quick-test demo pills so testing is effortless even in noisy rooms.

---

## 🛠️ Tech Stack
- **Framework:** Next.js 14 (App Router) + React 18 + TypeScript
- **Styling:** Tailwind CSS (Mobile-first, high contrast, clean typography)
- **Speech Recognition:** Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with `hi-IN` localization
- **Speech Synthesis:** Web Speech API (`SpeechSynthesisUtterance`) with Indian voice preference
- **Data Persistence:** Browser `localStorage` (Client-side, zero database setup required)
- **Icons & Effects:** `lucide-react`, `canvas-confetti`

---

## 🚀 Setup & Running Locally

### 1. Prerequisites
- Node.js (v18, v20, or v22+)
- npm / yarn / pnpm

### 2. Installation
```bash
# Clone or navigate to the project directory
cd "For business"

# Install dependencies
npm install
```

## 🚀 Quick Start & Evaluation Guide

### 🐳 Option A: 1-Command Start via Docker (Recommended for Judges)
Khatavani starts instantly with zero external configuration and **zero secret API keys**:
```bash
docker-compose up --build
```
Open **[http://localhost:3000](http://localhost:3000)** in Chrome or Edge.

---

### 💻 Option B: Run via Node.js
```bash
# 1. Install dependencies
npm install

# 2. Run development server (No API keys required - runs on local zero-cost fallback parser)
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### ⚙️ Option C: Cloud LLM Configuration (Optional)
The app runs completely without any `.env` file. If you wish to test with OpenAI or Groq, copy `.env.example`:
```bash
cp .env.example .env.local
```
Configure your `.env.local`:
```env
OPENAI_API_KEY=your_openai_api_key_here
# Or use Groq:
# GROQ_API_KEY=your_groq_api_key_here
# LLM_MODEL=llama-3.3-70b-versatile
```

---

## 🎬 Hackathon Demo Script (2-Minute Pitch)

Use this script during your hackathon presentation or demo video:

| Time | Action | Spoken Dialogue / Prompt | What Happens on Screen |
| :--- | :--- | :--- | :--- |
| **0:00 - 0:20** | **Hook & Problem** | *"Namaste judges! Indian small business owners don't have time to type on tiny keyboards while attending to customers. Today we present **Khatavani** (खातावानी) — jahan khata aapki vaani se banta hai."* | Show clean mobile dashboard with preloaded demo data and ₹600 sales. |
| **0:20 - 0:45** | **Recording a Sale** | Tap the central mic and speak:  <br/>**“Aaj 12 packets chai beche, 350 rupaye cash.”** | Speech transcribes live. The Confirmation Card pops up with: Type: Sale, Item: Chai packets, Qty: 12, Amount: ₹350, Mode: Cash. |
| **0:45 - 1:00** | **Voice Confirmation** | Say: **“Haan, save karo”** (or tap Save). | Confetti pops! Voice announces: *"Theek hai! ₹350 ki bikri save ho gayi."* Sales immediately update to ₹950 and Chai stock reduces from 25 to 13. |
| **1:00 - 1:20** | **Recording an Expense & Low Stock** | Tap mic and say: <br/>**“Doodh ke 2 packet kharide, 120 rupaye cash.”** | Confirmation card shows: Type: Expense, Item: Doodh, Amount: ₹120. Save the record. |
| **1:20 - 1:40** | **Spoken Business Intelligence** | Tap mic and ask: <br/>**“Aaj ki total sale kya hai?”** | The app responds with spoken audio: *"Aaj ki total sale ₹950 hai..."* <br/>Ask: **“Kaunsa stock kam hai?”** <br/>The app speaks low-stock warning: *"Doodh packets (8 packet) kam ho rahe hain."* |
| **1:40 - 2:00** | **Fallback & Conclusion** | *"Even if internet is flaky, our built-in fallback parser ensures 100% uptime with zero data loss. Khatavani empowers India's 60M micro-entrepreneurs to run on voice!"* | Show manual entry modal and how-it-works cheat sheet. |

---

## ⚠️ Limitations & Future Roadmap
- **Browser Speech Support:** Native Web Speech API is currently best supported in Chromium browsers (Chrome, Edge, Brave, Android Chrome). Future versions will integrate Wispr Flow streaming audio API directly via WebAssembly/WebSockets for 100% cross-platform coverage including Safari and iOS.
- **Multi-lingual Expansions:** Expanding from Hindi/Hinglish/English to Tamil, Telugu, Marathi, Bengali, and Gujarati.
- **WhatsApp Ledger Bot:** One-click integration allowing shopkeepers to send voice notes over WhatsApp to automatically log records into Khatavani.
- **Offline PWA:** Progressive Web App with offline service worker synchronization.
