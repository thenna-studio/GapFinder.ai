import React from "react";
import { prisma } from "@/lib/prisma";
import DashboardContent from "./components/DashboardContent";
import { Cpu } from "lucide-react";

// Force Next.js to dynamically render this page on every request to fetch latest DB state
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // Query all data from SQLite
  const totalFeedbacks = await prisma.feedback.count();
  const totalGaps = await prisma.gap.count();
  const totalOpportunities = await prisma.opportunity.count();
  
  const avgMarketScoreAggregate = await prisma.opportunity.aggregate({
    _avg: {
      marketScore: true,
    },
  });
  
  const avgMarketScore = avgMarketScoreAggregate._avg.marketScore 
    ? Math.round(avgMarketScoreAggregate._avg.marketScore) 
    : 0;

  const rawOpportunities = await prisma.opportunity.findMany({
    include: {
      gap: true,
    },
    orderBy: {
      marketScore: "desc",
    },
  });

  const rawGaps = await prisma.gap.findMany({
    include: {
      feedbacks: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const rawRecentFeedbacks = await prisma.feedback.findMany({
    orderBy: {
      createdAt: "desc",
    },
    take: 8,
  });

  // Serialize Date fields to ISO Strings to prevent Next.js serialization compile errors
  const opportunities = rawOpportunities.map((opp) => ({
    ...opp,
    createdAt: opp.createdAt.toISOString(),
    gap: {
      ...opp.gap,
      createdAt: opp.gap.createdAt.toISOString(),
    },
  }));

  const gaps = rawGaps.map((gap) => ({
    ...gap,
    createdAt: gap.createdAt.toISOString(),
    feedbacks: gap.feedbacks.map((fb) => ({
      ...fb,
      createdAt: fb.createdAt.toISOString(),
    })),
  }));

  const recentFeedbacks = rawRecentFeedbacks.map((fb) => ({
    ...fb,
    createdAt: fb.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Cpu className="h-8 w-8 text-primary" />
            AI Opportunity Engine
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm max-w-xl">
            Automatically clustering user complaints and customer frustrations into high-yield SaaS opportunities.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-white/5 text-xs text-muted-foreground self-start">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span>Active listening for Product Hunt & Reddit feeds</span>
        </div>
      </div>

      {/* Render Client-Side Interactive Filter and Content Dashboard */}
      <DashboardContent 
        initialOpportunities={opportunities}
        initialGaps={gaps}
        initialRecentFeedbacks={recentFeedbacks}
        totalFeedbacks={totalFeedbacks}
        totalGaps={totalGaps}
        totalOpportunities={totalOpportunities}
        avgMarketScore={avgMarketScore}
      />
    </div>
  );
}
