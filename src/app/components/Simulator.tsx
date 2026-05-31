"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Play, Sparkles, AlertCircle, CheckCircle2, Loader2, X, Lock, ShieldAlert } from "lucide-react";

const FEEDBACK_BATCHES = [
  {
    id: "batch-1",
    name: "Sample: AI Video Editors",
    description: "3 mock comments highlighting pricing and translation pain points.",
    feedbacks: [
      { content: "I love this AI video tool but it's $30/month. As a starting creator in India, that's way too expensive.", source: "reddit", author: "creator_raj", url: "https://reddit.com/r/youtube/comments/a1" },
      { content: "The auto-captioning is amazing but only supports English. I make Hindi and Tamil videos!", source: "reddit", author: "vlog_india", url: "https://reddit.com/r/youtube/comments/a2" },
      { content: "I just want to drop in my video, auto-detect silences, add captions, and export. Why is every editor like Adobe Premiere?", source: "reddit", author: "ez_cuts", url: "https://reddit.com/r/videoediting/comments/a3" }
    ]
  },
  {
    id: "batch-2",
    name: "Sample: Design & Screenshots",
    description: "3 mock comments highlighting student pricing and offline mode.",
    feedbacks: [
      { content: "I love this screenshot editor, but $19/mo is too much for students.", source: "producthunt", author: "alex_dev", url: "https://www.producthunt.com/posts/snap-b1" },
      { content: "Beautiful UI, but there's no offline support! I need to edit screenshots on flights.", source: "producthunt", author: "travel_founder", url: "https://www.producthunt.com/posts/snap-b2" },
      { content: "Why is there no student pricing tier? I'd pay $3-$5/mo but $19 is crazy.", source: "reddit", author: "r_student", url: "https://reddit.com/r/saas/comments/b3" }
    ]
  }
];

interface SimulatorProps {
  isAdmin: boolean;
}

export default function Simulator({ isAdmin }: SimulatorProps) {
  const router = useRouter();
  const [selectedBatchId, setSelectedBatchId] = useState(FEEDBACK_BATCHES[0].id);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Reset deck password modal state
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    setStatus(null);
    try {
      const batch = FEEDBACK_BATCHES.find((b) => b.id === selectedBatchId);
      if (!batch) return;
      const res = await fetch("/api/webhooks/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedbacks: batch.feedbacks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.details || "Failed to process feedbacks");
      setStatus({ type: "success", message: `Ingested ${data.data.ingestedFeedbacksCount} samples, created ${data.data.createdGapsCount} gaps and ${data.data.createdOpportunitiesCount} ideas!` });
      router.refresh();
    } catch (err: any) {
      setStatus({ type: "error", message: err.message || "An unexpected error occurred." });
    } finally {
      setLoading(false);
    }
  };

  const handleResetClick = () => {
    setShowResetModal(true);
    setResetPassword("");
    setResetError("");
  };

  const handleResetConfirm = async () => {
    setResetLoading(true);
    setResetError("");
    try {
      const res = await fetch("/api/webhooks/ingest", {
        method: "DELETE",
        headers: { "x-admin-password": resetPassword },
      });
      const data = await res.json();
      if (!res.ok) {
        setResetError(data.error || "Incorrect password. Access denied.");
        setResetLoading(false);
        return;
      }
      setShowResetModal(false);
      setStatus({ type: "success", message: "Database successfully cleared! Dashboard is empty." });
      router.refresh();
    } catch (err: any) {
      setResetError(err.message || "Failed to reset database.");
    } finally {
      setResetLoading(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      {/* Password Confirm Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl border border-red-500/30 shadow-2xl p-6 w-full max-w-sm space-y-5 relative">
            <button onClick={() => setShowResetModal(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-500/10 text-red-400">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Confirm Database Reset</h3>
                <p className="text-xs text-muted-foreground mt-0.5">This will permanently delete ALL data.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block">Admin Password</label>
              <input
                type="password"
                value={resetPassword}
                onChange={(e) => { setResetPassword(e.target.value); setResetError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleResetConfirm()}
                placeholder="Enter admin password..."
                className="w-full bg-black border border-white/10 focus:border-red-500/50 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-all placeholder:text-muted-foreground/50"
                autoFocus
              />
              {resetError && (
                <p className="text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5" /> {resetError}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={() => setShowResetModal(false)} className="flex-1 py-2.5 rounded-xl bg-black border border-white/5 text-muted-foreground hover:text-white text-xs font-semibold transition-all cursor-pointer">
                Cancel
              </button>
              <button
                onClick={handleResetConfirm}
                disabled={resetLoading || !resetPassword}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {resetLoading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Deleting...</> : <><ShieldAlert className="h-3.5 w-3.5" /> Wipe Database</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Simulator Panel */}
      <div className="glass p-6 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">Simulator Deck</h2>
          {isAdmin && (
            <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Lock className="h-2.5 w-2.5" /> Admin
            </span>
          )}
        </div>

        <div className="space-y-3 mb-5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block">Select Mock Data Batch</label>
          {FEEDBACK_BATCHES.map((batch) => (
            <button key={batch.id} onClick={() => setSelectedBatchId(batch.id)} disabled={loading} className={`w-full text-left p-3.5 rounded-xl border transition-all ${selectedBatchId === batch.id ? "border-primary/50 bg-primary/5 text-white" : "border-white/5 bg-black text-muted-foreground hover:bg-zinc-950 hover:text-white"}`}>
              <div className="font-semibold text-xs flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${selectedBatchId === batch.id ? "bg-primary" : "bg-zinc-600"}`} />
                {batch.name}
              </div>
              <div className="text-[10px] mt-1 text-muted-foreground/80 pl-3.5">{batch.description}</div>
            </button>
          ))}
        </div>

        {status && (
          <div className={`p-4 mb-4 rounded-xl border flex gap-3 ${status.type === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" : "bg-red-500/10 border-red-500/20 text-red-300"}`}>
            {status.type === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> : <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />}
            <div className="text-xs leading-relaxed font-medium">{status.message}</div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <button onClick={handleSimulate} disabled={loading} className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-black hover:brightness-110 active:scale-[0.98] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 disabled:pointer-events-none">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Running AI...</span></> : <><Play className="h-3.5 w-3.5 fill-black" /><span>Run Sample Batch</span></>}
          </button>
          <button onClick={handleResetClick} disabled={loading} className="py-3 px-4 rounded-xl bg-black border border-white/5 hover:bg-zinc-950 active:scale-[0.98] text-muted-foreground hover:text-red-400 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50">
            <ShieldAlert className="h-3.5 w-3.5" /> Reset Deck
          </button>
        </div>
      </div>
    </>
  );
}
