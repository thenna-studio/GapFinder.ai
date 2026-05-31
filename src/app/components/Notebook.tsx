"use client";

import React, { useState, useEffect } from "react";
import { Copy, Mail, Download, BookOpen, Check, X, Send, Loader2 } from "lucide-react";

export default function Notebook() {
  const [content, setContent] = useState("");
  const [copied, setCopied] = useState(false);
  
  // Email Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  // Load from local storage on mount
  useEffect(() => {
    const loadContent = () => {
      const saved = localStorage.getItem("gapfinder_notebook");
      if (saved) setContent(saved);
    };
    
    loadContent();

    // Listen for custom event from QuickAddButton
    const handleUpdate = () => loadContent();
    window.addEventListener("notebook_updated", handleUpdate);
    return () => window.removeEventListener("notebook_updated", handleUpdate);
  }, []);

  // Save to local storage whenever content changes
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    localStorage.setItem("gapfinder_notebook", val);
  };

  const handleCopy = () => {
    if (!content.trim()) return;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!content.trim()) return;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "GapFinder_Ideas.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSendEmail = async () => {
    if (!emailAddress || !content.trim()) return;
    setEmailStatus("sending");
    
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailAddress, content })
      });
      
      if (res.ok) {
        setEmailStatus("success");
        setTimeout(() => {
          setShowEmailModal(false);
          setEmailStatus("idle");
          setEmailAddress("");
        }, 2500);
      } else {
        setEmailStatus("error");
      }
    } catch {
      setEmailStatus("error");
    }
  };

  return (
    <>
      {/* Email Export Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl border border-white/10 shadow-2xl p-6 w-full max-w-sm space-y-5 relative">
            <button 
              onClick={() => { setShowEmailModal(false); setEmailStatus("idle"); }} 
              className="absolute top-4 right-4 text-muted-foreground hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Export to Email</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Send your notes as a .txt file.</p>
              </div>
            </div>

            {emailStatus === "success" ? (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                  <Check className="h-6 w-6 stroke-[3]" />
                </div>
                <h4 className="text-sm font-bold text-white">Sent successfully!</h4>
                <p className="text-xs text-muted-foreground">Check your inbox for the attachment.</p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block">Your Email</label>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(e) => { setEmailAddress(e.target.value); setEmailStatus("idle"); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSendEmail()}
                    placeholder="founder@example.com"
                    className="w-full bg-black border border-white/10 focus:border-primary/50 rounded-xl px-4 py-2.5 text-sm text-white outline-none placeholder:text-muted-foreground/50"
                    autoFocus
                  />
                  {emailStatus === "error" && <p className="text-xs text-red-400">Failed to send. Try again.</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowEmailModal(false)} className="flex-1 py-2.5 rounded-xl bg-black border border-white/5 text-muted-foreground hover:text-white text-xs font-semibold transition-all">Cancel</button>
                  <button 
                    onClick={handleSendEmail} 
                    disabled={emailStatus === "sending" || !emailAddress} 
                    className="flex-1 py-2.5 rounded-xl bg-primary text-black font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 transition-all hover:brightness-110"
                  >
                    {emailStatus === "sending" ? (
                      <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending...</>
                    ) : (
                      <><Send className="h-3.5 w-3.5" /> Send .txt</>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="glass p-5 rounded-2xl border border-white/5 bg-black/30 flex flex-col shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            Idea Scratchpad
          </h3>
          <span className="text-[9px] uppercase tracking-widest text-muted-foreground font-semibold">
            Auto-saves locally
          </span>
        </div>

        <textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Type, paste, and alter your startup ideas here... This acts like a sticky notepad."
          className="w-full h-36 bg-black/50 border border-white/10 rounded-xl p-4 text-xs text-zinc-300 leading-relaxed resize-none overflow-y-auto focus:border-primary/50 focus:outline-none placeholder:text-muted-foreground/40 font-medium"
        />

        <div className="grid grid-cols-3 gap-2 mt-4">
          <button
            onClick={handleCopy}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-black border border-white/5 hover:bg-white/5 transition-all text-xs text-muted-foreground hover:text-white"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            <span className="font-semibold text-[10px]">Copy</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-black border border-white/5 hover:bg-white/5 transition-all text-xs text-muted-foreground hover:text-white"
          >
            <Download className="h-4 w-4" />
            <span className="font-semibold text-[10px]">Download</span>
          </button>
          <button
            onClick={() => setShowEmailModal(true)}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-black border border-white/5 hover:bg-white/5 transition-all text-xs text-muted-foreground hover:text-white"
          >
            <Mail className="h-4 w-4" />
            <span className="font-semibold text-[10px]">Email</span>
          </button>
        </div>
      </div>
    </>
  );
}
