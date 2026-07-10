import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Riciclapp — Gestione Rifiuti Intelligente",
  description:
    "Piattaforma smart per la gestione dei rifiuti urbani: riciclo intelligente, segnalazioni, calendario raccolta e gamification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className="h-full antialiased scroll-smooth">
      <body className="min-h-full">{children}</body>
    </html>
  );
}