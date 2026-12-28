import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "AI Document Chat",
  description: "Upload documents and ask questions with source-grounded AI answers.",
};

const navItems = [
  { href: "/upload", label: "Upload" },
  { href: "/chat", label: "Chat" },
  { href: "/chunks", label: "Sources" },
  { href: "/about", label: "How it works" },
];

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#e0e7ff,_transparent_34%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_45%,_#f8fafc_100%)]">
          <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
              <Link href="/" className="flex items-center gap-3 font-semibold text-slate-950">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white shadow-soft">
                  AI
                </span>
                <span>Document Chat</span>
              </Link>
              <nav className="order-last flex w-full items-center gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white p-1 text-sm text-slate-600 shadow-sm md:order-none md:w-auto">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 transition hover:bg-slate-100 hover:text-slate-950 sm:px-4"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Link
                href="/upload"
                className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                Upload
              </Link>
            </div>
          </header>
          <main>{children}</main>
          <footer className="border-t border-slate-200/80 bg-white/60">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
              <p>Portfolio RAG demo built with Next.js, TypeScript, Tailwind CSS, and OpenAI.</p>
              <p>Version 1 uses local in-memory storage for simple local demos.</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
