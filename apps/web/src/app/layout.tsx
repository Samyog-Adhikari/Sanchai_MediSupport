import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sanchai - Handwritten Prescription Reader & Home Medicine Matcher",
  description: "AI-assisted handwritten prescription transcription, uncertainty verification, and home medicine drawer inventory matcher.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fafbfc] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
