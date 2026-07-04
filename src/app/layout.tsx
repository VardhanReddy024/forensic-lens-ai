import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Forensic Lens AI — Smarter Investigations. Faster Justice.",
  description:
    "AI-powered digital investigation agent that analyzes evidence, correlates findings, and generates investigation-ready reports.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <div className="aurora" />
        <div className="grid-overlay" />
        {children}
      </body>
    </html>
  );
}
