import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "BookShelf — FlyRank AI Capstone",
  description:
    "MVVM React & Next.js book discovery, streaming AI concierge, and accessible UI capstone built with AI assistance.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4f46e5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        <AuthProvider>
          <Header />
          <div id="main-content" className="flex-1" tabIndex={-1}>
            {children}
          </div>
        </AuthProvider>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 text-center text-xs text-slate-600">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>BookShelf · FlyRank AI Frontend AI Engineering Capstone</span>
            <nav aria-label="Footer navigation" className="flex items-center gap-4">
              <Link href="/health" className="hover:text-brand-600 hover:underline">
                System Health
              </Link>
              <Link href="/playground" className="hover:text-brand-600 hover:underline">
                A11y Playground
              </Link>
              <a
                href="https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 hover:underline"
              >
                GitHub
              </a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
