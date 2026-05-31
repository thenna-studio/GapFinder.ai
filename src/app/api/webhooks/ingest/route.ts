import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { analyzeFeedback } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { feedbacks } = body;

    if (!feedbacks || !Array.isArray(feedbacks) || feedbacks.length === 0) {
      return NextResponse.json(
        { error: 'Invalid payload: feedbacks array is required and must not be empty' },
        { status: 400 }
      );
    }

    // --- AUTO-CLEANUP: Delete records older than 14 days ---
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    await prisma.opportunity.deleteMany({ where: { createdAt: { lt: fourteenDaysAgo } } });
    await prisma.feedback.deleteMany({ where: { createdAt: { lt: fourteenDaysAgo } } });
    await prisma.gap.deleteMany({ where: { createdAt: { lt: fourteenDaysAgo } } });
    // --------------------------------------------------------

    // 1. Filter out duplicate posts within the incoming batch itself (in case of crossposts or multiple runs)
    const uniqueIncoming = [];
    const seenUrls = new Set();
    for (const fb of feedbacks) {
      if (fb.url) {
        if (seenUrls.has(fb.url)) {
          continue; // Skip duplicates within the payload
        }
        seenUrls.add(fb.url);
      }
      uniqueIncoming.push(fb);
    }

    // 2. Filter out feedbacks that already exist in the database (by URL) to prevent duplicates and save API tokens
    const filteredFeedbacks = [];
    for (const fb of uniqueIncoming) {
      if (fb.url) {
        const existing = await prisma.feedback.findFirst({
          where: { url: fb.url },
        });
        if (existing) {
          continue; // Skip already-ingested posts!
        }
      }
      filteredFeedbacks.push(fb);
    }

    // Return early if no new posts were found
    if (filteredFeedbacks.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No new feedbacks to process. All inputs are already ingested.',
        data: {
          ingestedFeedbacksCount: 0,
          createdGapsCount: 0,
          createdOpportunitiesCount: 0,
        },
      });
    }

    // 2. Ingest only the new raw feedbacks
    const createdFeedbacksResults = await Promise.all(
      filteredFeedbacks.map(async (fb) => {
        try {
          return await prisma.feedback.create({
            data: {
              content: fb.content,
              source: fb.source || 'unknown',
              author: fb.author || null,
              url: fb.url || null,
            },
          });
        } catch (err) {
          // Catch unique constraint violation and skip
          console.warn(`Duplicate feedback insertion skipped for URL: ${fb.url}`);
          return null;
        }
      })
    );
    const createdFeedbacks = createdFeedbacksResults.filter((fb) => fb !== null);

    // Return early if no new posts were successfully ingested
    if (createdFeedbacks.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No new feedbacks to process. All inputs are already ingested.',
        data: {
          ingestedFeedbacksCount: 0,
          createdGapsCount: 0,
          createdOpportunitiesCount: 0,
        },
      });
    }

    // 2. Pass these to Gemini to analyze and discover gaps & opportunities
    const analysis = await analyzeFeedback(createdFeedbacks);

    // 3. Store the gaps and opportunities, and associate the feedbacks
    let totalGaps = 0;
    let totalOpportunities = 0;

    for (const gapData of analysis.gaps) {
      // Upsert the Gap — match by title so re-runs update instead of duplicating
      const createdGap = await prisma.gap.upsert({
        where: { title: gapData.title },
        update: {
          description: gapData.description,
          category: gapData.category,
          demandLevel: gapData.demandLevel,
        },
        create: {
          title: gapData.title,
          description: gapData.description,
          category: gapData.category,
          demandLevel: gapData.demandLevel,
        },
      });
      totalGaps++;

      // Associate the feedbacks that inspired this gap
      if (gapData.sourceCommentIndexes && gapData.sourceCommentIndexes.length > 0) {
        await Promise.all(
          gapData.sourceCommentIndexes.map(async (index) => {
            if (index >= 0 && index < createdFeedbacks.length) {
              const feedbackId = createdFeedbacks[index].id;
              await prisma.feedback.update({
                where: { id: feedbackId },
                data: { gapId: createdGap.id },
              });
            }
          })
        );
      }

      // Upsert Opportunities — match by title + gapId so re-runs update instead of duplicating
      if (gapData.opportunities && gapData.opportunities.length > 0) {
        await Promise.all(
          gapData.opportunities.map(async (opp) => {
            await prisma.opportunity.upsert({
              where: {
                title_gapId: {
                  title: opp.title,
                  gapId: createdGap.id,
                },
              },
              update: {
                tagline: opp.tagline,
                description: opp.description,
                targetAudience: opp.targetAudience,
                monetization: opp.monetization,
                mvpFeatures: opp.mvpFeatures.join('\n'),
                pricing: opp.pricing,
                launchStrategy: opp.launchStrategy,
                marketScore: opp.marketScore,
                competition: opp.competition,
                demand: opp.demand,
                uniqueness: opp.uniqueness,
                profitability: opp.profitability,
              },
              create: {
                title: opp.title,
                tagline: opp.tagline,
                description: opp.description,
                targetAudience: opp.targetAudience,
                monetization: opp.monetization,
                mvpFeatures: opp.mvpFeatures.join('\n'),
                pricing: opp.pricing,
                launchStrategy: opp.launchStrategy,
                marketScore: opp.marketScore,
                competition: opp.competition,
                demand: opp.demand,
                uniqueness: opp.uniqueness,
                profitability: opp.profitability,
                gapId: createdGap.id,
              },
            });
            totalOpportunities++;
          })
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Feedbacks successfully processed and analyzed.',
      data: {
        ingestedFeedbacksCount: createdFeedbacks.length,
        createdGapsCount: totalGaps,
        createdOpportunitiesCount: totalOpportunities,
      },
    });
  } catch (error: any) {
    console.error('Webhook ingestion error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const providedPassword = request.headers.get('x-admin-password');

    if (!adminPassword || providedPassword !== adminPassword) {
      return NextResponse.json({ error: 'Unauthorized: Incorrect admin password.' }, { status: 401 });
    }

    await prisma.opportunity.deleteMany();
    await prisma.feedback.deleteMany();
    await prisma.gap.deleteMany();
    
    return NextResponse.json({
      success: true,
      message: 'Database successfully cleared.',
    });
  } catch (error: any) {
    console.error('Error clearing database:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
