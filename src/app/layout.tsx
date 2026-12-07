import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WarmLine — Precision Founder Outreach for Indian Startups",
  description:
    "Mapped-inspired cold-emailing workflow for curated startups in India. Built with zero paid API keys.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
