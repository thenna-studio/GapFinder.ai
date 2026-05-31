"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MessageSquare, Layers, Lightbulb, ArrowRight, Target, DollarSign,
  CheckCircle2, Compass, Filter, Calendar, SlidersHorizontal, X,
  TrendingDown, Trash2, Lock, Unlock, ShieldAlert, Loader2, AlertCircle
} from "lucide-react";
import Simulator from "./Simulator";
import Notebook from "./Notebook";

export interface SerializedFeedback {
  id: string; content: string; source: string;
  url: string | null; author: string | null;
  createdAt: string; gapId: string | null;
}
export interface SerializedGap {
  id: string; title: string; description: string;
  category: string; demandLevel: string; createdAt: string;
  feedbacks: SerializedFeedback[];
}
export interface SerializedOpportunity {
  id: string; title: string; tagline: string; description: string;
  targetAudience: string; monetization: string; mvpFeatures: string;
  marketScore: number; competition: number; demand: number;
  uniqueness: number; profitability: number; pricing: string;
  launchStrategy: string; createdAt: string; gapId: string;
  gap: { id: string; title: string; description: string; category: string; demandLevel: string; createdAt: string; };
}

interface Props {
  initialOpportunities: SerializedOpportunity[];
  initialGaps: SerializedGap[];
  initialRecentFeedbacks: SerializedFeedback[];
  totalFeedbacks: number; totalGaps: number;
  totalOpportunities: number; avgMarketScore: number;
}

export default function DashboardContent({
  initialOpportunities, initialGaps, initialRecentFeedbacks,
  totalFeedbacks, totalGaps, totalOpportunities, avgMarketScore
}: Props) {
  const router = useRouter();

  // Filter & sort state
  const [importanceFilter, setImportanceFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");

  // Admin state
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Local lists (for instant UI removal without full page refresh)
  const [opportunities, setOpportunities] = useState(initialOpportunities);
  const [feedbacks, setFeedbacks] = useState(initialRecentFeedbacks);

  const resetFilters = () => { setImportanceFilter("all"); setDateFilter(""); setSortBy("date_desc"); };
  const isFilterActive = useMemo(() => importanceFilter !== "all" || dateFilter !== "", [importanceFilter, dateFilter]);

  const filteredOpportunities = useMemo(() => {
    let r = [...opportunities];
    if (importanceFilter !== "all") r = r.filter(o => o.gap.demandLevel === importanceFilter);
    if (dateFilter) r = r.filter(o => o.createdAt.split("T")[0] === dateFilter);
    r.sort((a, b) => {
      if (sortBy === "date_desc") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    return r;
  }, [opportunities, importanceFilter, dateFilter, sortBy]);

  const filteredGaps = useMemo(() => {
    let r = [...initialGaps];
    if (importanceFilter !== "all") r = r.filter(g => g.demandLevel === importanceFilter);
    if (dateFilter) r = r.filter(g => g.createdAt.split("T")[0] === dateFilter);
    return r;
  }, [initialGaps, importanceFilter, dateFilter]);

  // Admin login
  const handleLogin = async () => {
    setLoginLoading(true); setLoginError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword }),
      });
      if (res.ok) {
        setIsAdmin(true); setShowLoginModal(false); setLoginPassword("");
      } else {
        setLoginError("Incorrect password. Access denied.");
      }
    } catch { setLoginError("Server error. Try again."); }
    finally { setLoginLoading(false); }
  };

  // Delete opportunity
  const handleDeleteOpportunity = async (id: string) => {
    const res = await fetch(`/api/admin?id=${id}&type=opportunity`, {
      method: "DELETE",
      headers: { "x-admin-password": loginPassword || "admin" },
    });
    if (res.ok) {
      setOpportunities(prev => prev.filter(o => o.id !== id));
    }
  };

  // Delete feedback
  const handleDeleteFeedback = async (id: string) => {
    const res = await fetch(`/api/admin?id=${id}&type=feedback`, {
      method: "DELETE",
      headers: { "x-admin-password": loginPassword || "admin" },
    });
    if (res.ok) {
      setFeedbacks(prev => prev.filter(f => f.id !== id));
    }
  };

  const demandColor = (level: string) =>
    level === "High" ? "bg-red-500/10 text-red-400 border border-red-500/20"
    : level === "Medium" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
    : "bg-blue-500/10 text-blue-400 border border-blue-500/20";

  return (
    <div className="space-y-8">

      {/* Admin Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl border border-white/10 shadow-2xl p-6 w-full max-w-sm space-y-5 relative">
            <button onClick={() => setShowLoginModal(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-white">
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400"><ShieldAlert className="h-5 w-5" /></div>
              <div>
                <h3 className="font-bold text-white text-sm">Admin Login</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Enter password to unlock admin controls.</p>
              </div>
            </div>
            <div className="space-y-2">
              <input
                type="password" value={loginPassword} placeholder="Admin password..."
                onChange={e => { setLoginPassword(e.target.value); setLoginError(""); }}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                className="w-full bg-black border border-white/10 focus:border-primary/50 rounded-xl px-4 py-2.5 text-sm text-white outline-none placeholder:text-muted-foreground/50"
                autoFocus
              />
              {loginError && <p className="text-xs text-red-400 flex items-center gap-1.5"><AlertCircle className="h-3.5 w-3.5" />{loginError}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowLoginModal(false)} className="flex-1 py-2.5 rounded-xl bg-black border border-white/5 text-muted-foreground hover:text-white text-xs font-semibold transition-all cursor-pointer">Cancel</button>
              <button onClick={handleLogin} disabled={loginLoading || !loginPassword} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
                {loginLoading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Verifying...</> : <><Lock className="h-3.5 w-3.5" />Login</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Banner */}
      {isAdmin && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold">
          <div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4" /> Admin Mode Active — Delete controls are enabled.</div>
          <button onClick={() => setIsAdmin(false)} className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"><Unlock className="h-3.5 w-3.5" />Logout</button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Feedbacks Scraped", value: totalFeedbacks, icon: <MessageSquare className="h-6 w-6" />, color: "bg-cyan-500/10 text-cyan-400" },
          { label: "Market Gaps Found", value: totalGaps, icon: <Layers className="h-6 w-6" />, color: "bg-teal-500/10 text-teal-400" },
          { label: "Startup Ideas", value: totalOpportunities, icon: <Lightbulb className="h-6 w-6" />, color: "bg-primary/10 text-primary" },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="glass p-5 rounded-2xl border border-white/5 flex items-center gap-4 relative overflow-hidden shadow-lg">
            <div className="absolute right-0 bottom-0 w-16 h-16 bg-black rounded-tl-full" />
            <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground block uppercase tracking-wider">{label}</span>
              <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="glass p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-2 text-white">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <span className="font-bold text-sm">Dashboard Filters & Sort</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-black border border-white/5 px-3 py-2 rounded-xl text-xs focus-within:border-primary/50 transition-all">
            <Filter className="h-3.5 w-3.5 text-primary" />
            <select value={importanceFilter} onChange={e => setImportanceFilter(e.target.value)} className="bg-transparent text-white font-medium outline-none cursor-pointer">
              <option value="all" className="bg-[#04040a]">All Importance Levels</option>
              <option value="High" className="bg-[#04040a]">High Demand Only</option>
              <option value="Medium" className="bg-[#04040a]">Medium Demand Only</option>
              <option value="Low" className="bg-[#04040a]">Low Demand Only</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-black border border-white/5 px-3 py-2 rounded-xl text-xs focus-within:border-primary/50 transition-all">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="bg-transparent text-white font-medium outline-none cursor-pointer" />
          </div>
          <div className="flex items-center gap-2 bg-black border border-white/5 px-3 py-2 rounded-xl text-xs focus-within:border-primary/50 transition-all">
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="bg-transparent text-white font-medium outline-none cursor-pointer">
              <option value="date_desc" className="bg-[#04040a]">Sort: Newest First</option>
              <option value="date_asc" className="bg-[#04040a]">Sort: Oldest First</option>
            </select>
          </div>
          {isFilterActive && (
            <button onClick={resetFilters} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold cursor-pointer transition-all">
              <X className="h-3.5 w-3.5" />Clear
            </button>
          )}
          {/* Admin login toggle */}
          {!isAdmin ? (
            <button onClick={() => setShowLoginModal(true)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black border border-white/5 text-muted-foreground hover:text-amber-400 text-xs font-semibold cursor-pointer transition-all">
              <Lock className="h-3.5 w-3.5" />Admin
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Opportunities Feed */}
        <div className="lg:col-span-2 space-y-6" id="opportunities">
          <div className="flex items-center justify-between border-b border-border/40 pb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Top startup opportunities {isFilterActive && `(${filteredOpportunities.length})`}
              </h2>
            </div>
            <span className="text-xs text-muted-foreground font-medium">Ranked by Market Feasibility</span>
          </div>

          {filteredOpportunities.length === 0 ? (
            <div className="glass p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center justify-center">
              <div className="p-4 rounded-full bg-black text-muted-foreground/50 border border-white/5 mb-4"><Compass className="h-10 w-10" /></div>
              <h3 className="text-base font-semibold text-white">No matching startup opportunities</h3>
              <p className="text-xs text-muted-foreground max-w-sm mt-1 leading-relaxed">
                {isFilterActive ? "Try resetting filters." : "Use the AI Control Deck on the right to load live Reddit opportunities!"}
              </p>
              {isFilterActive && (
                <button onClick={resetFilters} className="mt-4 px-4 py-2 rounded-xl bg-primary text-black font-bold text-xs cursor-pointer">Show All</button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredOpportunities.map(opp => (
                <div key={opp.id} className="glass p-6 rounded-2xl border border-white/5 glow-hover flex flex-col sm:flex-row justify-between gap-6 shadow-xl relative overflow-hidden">
                  {isAdmin && (
                    <button onClick={() => handleDeleteOpportunity(opp.id)} className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all z-10" title="Delete opportunity">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <div className="space-y-3.5 flex-1">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-white tracking-tight">{opp.title}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-black border border-white/10 text-[10px] font-semibold text-primary uppercase tracking-wider">{opp.gap.category}</span>
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${demandColor(opp.gap.demandLevel)}`}>{opp.gap.demandLevel} Demand</span>
                      </div>
                      <p className="text-xs font-semibold text-teal-400 mt-0.5">{opp.tagline}</p>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{opp.description}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-muted-foreground/80 font-medium">
                      <div className="flex items-center gap-1.5"><Target className="h-3.5 w-3.5 text-muted-foreground/60" /><span>Audience: <strong className="text-zinc-300">{opp.targetAudience}</strong></span></div>
                      <div className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5 text-muted-foreground/60" /><span>Pricing: <strong className="text-zinc-300">{opp.pricing.split(' ')[0]}</strong></span></div>
                      <div className="flex items-center gap-1 text-muted-foreground/50 font-mono text-[10px]"><Calendar className="h-3 w-3" /><span>{new Date(opp.createdAt).toLocaleDateString()}</span></div>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center justify-center gap-4 shrink-0 sm:border-l sm:border-border/40 sm:pl-6">
                    <Link href={`/opportunities/${opp.id}`} className="py-2 px-3.5 rounded-lg bg-primary hover:brightness-110 text-black font-extrabold text-xs flex items-center gap-1 transition-all">
                      <span>View Blueprint</span><ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Simulator + Notebook */}
        <div className="space-y-6">
          <Simulator isAdmin={isAdmin} />
          <Notebook />
        </div>
      </div>

      {/* Gaps Section */}
      <div className="border-t border-border/40 pt-8" id="gaps">
        <div className="flex items-center justify-between border-b border-border/40 pb-3 mb-6">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold text-white tracking-tight">Detected recurring gaps {isFilterActive && `(${filteredGaps.length})`}</h2>
          </div>
          <span className="text-xs text-muted-foreground font-medium">Clustered from multiple raw complaints</span>
        </div>
        {filteredGaps.length === 0 ? (
          <div className="glass p-12 rounded-2xl border border-white/5 text-center">
            <h3 className="text-sm font-semibold text-white">No matching market gaps</h3>
            <p className="text-xs text-muted-foreground max-w-xs mt-1 mx-auto">{isFilterActive ? "Clear filters to see all gaps." : "Run the AI Control Deck to load gaps."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGaps.map(gap => (
              <div key={gap.id} className="glass p-5 rounded-2xl border border-white/5 flex flex-col justify-between gap-5 relative overflow-hidden">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest block mb-0.5">{gap.category}</span>
                      <h3 className="text-base font-bold text-white leading-snug tracking-tight">{gap.title}</h3>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${demandColor(gap.demandLevel)}`}>{gap.demandLevel} Demand</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{gap.description}</p>
                </div>
                <div className="pt-3 border-t border-border/40 space-y-2">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest block">Source comments ({gap.feedbacks.length})</span>
                  <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                    {gap.feedbacks.map(fb => (
                      <div key={fb.id} className="text-[10px] p-2 rounded bg-black border border-white/5 text-zinc-300 italic leading-normal">
                        &ldquo;{fb.content}&rdquo;
                        <span className="text-primary not-italic font-semibold text-[9px] ml-1.5">— @{fb.author || "anon"} ({fb.source})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Raw Comments Feed */}
      <div className="border-t border-border/40 pt-8" id="comments">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-white tracking-tight">Recent Scrapes Feed</h2>
        </div>
        {feedbacks.length === 0 ? (
          <div className="glass p-8 rounded-2xl border border-white/5 text-center text-xs text-muted-foreground">
            No scraped comments yet. Run the AI Control Deck to populate the feed!
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/5 overflow-hidden shadow-xl">
            <div className="px-5 py-3 border-b border-border/40 bg-black flex items-center justify-between">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />Live Ingestion Stream
              </span>
              <span className="text-[10px] text-muted-foreground font-mono">feedbacks.log</span>
            </div>
            <div className="divide-y divide-border/40 font-mono text-[11px] bg-black">
              {feedbacks.map(fb => (
                <div key={fb.id} className="p-4 flex flex-col sm:flex-row justify-between gap-3 hover:bg-zinc-950 transition-all group">
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-primary font-bold">@{fb.author || "anon"}</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/5 text-[9px] font-semibold text-muted-foreground">{fb.source}</span>
                      {fb.gapId && <span className="text-[9px] text-teal-400 font-semibold flex items-center gap-0.5"><CheckCircle2 className="h-3 w-3" />Clustered</span>}
                    </div>
                    <p className="text-zinc-300 leading-relaxed">&ldquo;{fb.content}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-muted-foreground">{new Date(fb.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isAdmin && (
                      <button onClick={() => handleDeleteFeedback(fb.id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100" title="Delete feedback">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
