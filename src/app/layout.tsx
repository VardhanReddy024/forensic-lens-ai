import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forensic Lens AI — Smarter Investigations. Faster Justice.",
  description:
    "AI-powered digital investigation agent that analyzes evidence, correlates findings, and generates investigation-ready reports.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="aurora" />
        <div className="grid-overlay" />
        {children}
      </body>
    </html>
  );
}
