import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Khatavani (खातावानी) — Voice-First Daily Business Ledger for Indian Micro-Businesses",
  description: "Record sales and expenses by speaking naturally in Hindi, Hinglish, or English. Built for Scaler × Wispr Flow India Runs on Voice Hackathon.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className="antialiased bg-slate-50 text-gray-900 selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
