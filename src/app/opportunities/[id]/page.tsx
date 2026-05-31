import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { 
  ArrowLeft, 
  Target, 
  DollarSign, 
  Rocket, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  MessageSquare, 
  ShieldAlert, 
  TrendingUp, 
  FileText 
} from "lucide-react";
import Notebook from "../../components/Notebook";
import QuickAddButton from "../../components/QuickAddButton";

export const dynamic = "force-dynamic";

interface OpportunityPageProps {
  params: Promise<{ id: string }>;
}

export default async function OpportunityDetailPage({ params }: OpportunityPageProps) {
  // Await params as required by Next.js 15/16 standard
  const resolvedParams = await params;
  const { id } = resolvedParams;

  // Fetch opportunity and its associated gap and feedbacks
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      gap: {
        include: {
          feedbacks: true,
        },
      },
    },
  });

  if (!opportunity) {
    notFound();
  }

  // Parse MVP features (stored as a newline-separated string)
  const mvpFeaturesList = opportunity.mvpFeatures.split("\n").filter(f => f.trim().length > 0);

  return (
    <div className="space-y-8 pb-16">
      {/* Back to Dashboard Navigation */}
      <div>
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-white transition-all bg-black border border-white/5 px-3 py-1.5 rounded-lg"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      {/* Hero Header */}
      <div className="glass p-6 md:p-8 rounded-3xl border border-white/5 relative overflow-hidden shadow-2xl">
        {/* Top glowing ambient circle */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="space-y-3.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-wider">
                {opportunity.gap.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-teal-500/10 border border-teal-500/20 text-[10px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> AI Blueprint Active
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-white tracking-tight leading-none">{opportunity.title}</h1>
                <p className="text-base font-semibold text-teal-400 mt-1 leading-normal">{opportunity.tagline}</p>
              </div>
              <QuickAddButton opportunity={{ title: opportunity.title, tagline: opportunity.tagline, features: mvpFeaturesList }} />
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              {opportunity.description}
            </p>

            {/* Core Target Details */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground/80 font-medium">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-muted-foreground/50" />
                <span>Target Audience: <strong className="text-zinc-300 font-semibold">{opportunity.targetAudience}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground/50" />
                <span>Monetization Model: <strong className="text-zinc-300 font-semibold">{opportunity.monetization}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Blueprints & Evidential comments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Project Blueprint */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 border-b border-border/40 pb-3">
            <Rocket className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-white tracking-tight">Opportunity Blueprint</h2>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* MVP Core Features */}
            <div className="glass p-6 rounded-2xl border border-white/5 shadow-lg space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Core MVP Features (Build Scope)
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Prioritize these high-yield features to build an effective Minimum Viable Product (MVP) addressing the core frustrations.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {mvpFeaturesList.map((feature, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-black border border-white/5 flex gap-3 items-start">
                    <CheckCircle2 className="h-5 w-5 text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-xs text-white block">Feature #{idx + 1}</span>
                      <span className="text-xs text-muted-foreground leading-normal mt-0.5 block">{feature}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Model & Monetization */}
            <div className="glass p-6 rounded-2xl border border-white/5 shadow-lg space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Monetization & Pricing Architecture
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Suggested strategy to convert user frustrations (e.g. &ldquo;too expensive&rdquo;, &ldquo;lack of student tier&rdquo;) into recurring income.
              </p>
              
              <div className="p-4 rounded-xl bg-black border border-white/5 space-y-2">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <span className="text-xs font-semibold text-white">Suggested Starting Pricing</span>
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider">
                    {opportunity.monetization}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-white pt-1">{opportunity.pricing}</p>
                <div className="text-xs text-muted-foreground leading-relaxed pt-1">
                  By targeting the pricing gap head-on, this strategy captures highly underserved segments of the competitor&apos;s userbase.
                </div>
              </div>
            </div>

            {/* Go-To-Market (GTM) Strategy */}
            <div className="glass p-6 rounded-2xl border border-white/5 shadow-lg space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
                <span className="h-2 w-2 rounded-full bg-purple-400" />
                Go-To-Market (GTM) Launch Playbook
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Step-by-step roadmap to acquire your first 100 active customers by positioning directly against existing weaknesses.
              </p>
              
              <div className="p-4 rounded-xl bg-black border border-white/5 flex gap-3 items-start">
                <FileText className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold text-xs text-white block">Launch Strategy</span>
                  <p className="text-xs text-muted-foreground leading-relaxed">{opportunity.launchStrategy}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Idea Notebook & Empirical Evidence Feed */}
        <div className="space-y-6">
          {/* Sticky Notebook at top */}
          <div className="sticky top-6">
            <Notebook />
          </div>

          <div className="flex items-center gap-2 border-b border-border/40 pb-3">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-white tracking-tight">Empirical Evidence Feed</h2>
          </div>

          <div className="glass p-6 rounded-2xl border border-white/5 shadow-lg space-y-5">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Clustered Market Gap</h3>
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest block mt-1.5">
                Gap Title
              </span>
              <p className="text-xs font-semibold text-white mt-1 leading-normal">
                {opportunity.gap.title}
              </p>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                {opportunity.gap.description}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-border/40">
              <h4 className="text-xs font-bold text-white tracking-tight uppercase tracking-wider">
                Verbatim User Complaints ({opportunity.gap.feedbacks.length})
              </h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                This opportunity was synthesized directly from the following real-world complaints:
              </p>
              
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {opportunity.gap.feedbacks.map((fb) => (
                  <div 
                    key={fb.id} 
                    className="p-3.5 rounded-xl bg-black border border-white/5 space-y-2 text-zinc-300 relative overflow-hidden"
                  >
                    <p className="text-xs italic leading-relaxed">&ldquo;{fb.content}&rdquo;</p>
                    
                    <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-white/[0.03]">
                      <span className="font-semibold text-primary">@{fb.author || "anonymous"}</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/5 text-[9px] text-muted-foreground">
                        {fb.source}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
