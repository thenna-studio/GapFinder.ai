import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Sparkles, Database } from "lucide-react";
import SidebarNav from "./components/SidebarNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GapFinder.ai - AI-Powered Startup Opportunity Agent",
  description: "Scan Product Hunt comments and Reddit threads to discover high-value startup gaps and SaaS ideas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex bg-[#020206] text-foreground bg-radial-glow bg-radial-teal">
        {/* Dashboard Sidebar Navigation */}
        <aside className="w-64 fixed inset-y-0 left-0 hidden md:flex flex-col border-r border-border glass z-20">
          <div className="h-16 flex items-center px-6 border-b border-border/60">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-white">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary to-teal-400 text-black">
                <Sparkles className="h-5 w-5" />
              </div>
              <span>GapFinder<span className="text-primary font-extrabold">.ai</span></span>
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-between py-6 px-4">
              <SidebarNav />

            {/* Sidebar Footer Database Status */}
            <div className="p-3.5 rounded-xl glass border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Database className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">Engine Active</span>
                  <span className="text-[10px] text-muted-foreground">SQLite (LibSQL)</span>
                </div>
              </div>
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
          </div>
        </aside>

        {/* Main Application Container */}
        <div className="flex-1 flex flex-col md:pl-64 min-h-screen">
          {/* Header Mobile Frame */}
          <header className="h-16 flex items-center justify-between px-6 border-b border-border/40 glass sticky top-0 z-10 md:hidden">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary to-teal-400 text-black">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <span>GapFinder<span className="text-primary font-bold">.ai</span></span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold">Live</span>
            </div>
          </header>

          {/* Main Page Area */}
          <main className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
