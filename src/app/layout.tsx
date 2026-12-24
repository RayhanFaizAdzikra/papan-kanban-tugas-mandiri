import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Papan Kanban Tugas Mandiri",
  description: "Spec-Driven Vibe Coding, GitHub Workflow & Vercel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[radial-gradient(ellipse_at_top,#e0e7ff_0%,#f8fafc_45%,#eef2f6_100%)] text-slate-900 antialiased selection:bg-indigo-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
