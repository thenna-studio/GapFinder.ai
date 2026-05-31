import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST: Verify admin password (login check)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;
    
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      return NextResponse.json({ error: 'Admin password not configured on server.' }, { status: 500 });
    }

    if (password !== adminPassword) {
      return NextResponse.json({ error: 'Incorrect admin password.' }, { status: 401 });
    }

    return NextResponse.json({ success: true, message: 'Admin access granted.' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Server error', details: error.message }, { status: 500 });
  }
}

// DELETE: Remove a single Opportunity or Feedback by ID
export async function DELETE(request: Request) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const providedPassword = request.headers.get('x-admin-password');

    if (!adminPassword || providedPassword !== adminPassword) {
      return NextResponse.json({ error: 'Unauthorized: Incorrect admin password.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type'); // "opportunity" | "feedback"

    if (!id || !type) {
      return NextResponse.json({ error: 'Missing id or type parameter.' }, { status: 400 });
    }

    if (type === 'opportunity') {
      await prisma.opportunity.delete({ where: { id } });
      return NextResponse.json({ success: true, message: `Opportunity ${id} deleted.` });
    }

    if (type === 'feedback') {
      await prisma.feedback.delete({ where: { id } });
      return NextResponse.json({ success: true, message: `Feedback ${id} deleted.` });
    }

    return NextResponse.json({ error: 'Invalid type. Must be "opportunity" or "feedback".' }, { status: 400 });
  } catch (error: any) {
    console.error('Admin delete error:', error);
    return NextResponse.json({ error: 'Server error', details: error.message }, { status: 500 });
  }
}

// PUT: Manually add a custom opportunity (linked to an auto-created gap)
export async function PUT(request: Request) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const providedPassword = request.headers.get('x-admin-password');

    if (!adminPassword || providedPassword !== adminPassword) {
      return NextResponse.json({ error: 'Unauthorized: Incorrect admin password.' }, { status: 401 });
    }

    const body = await request.json();
    const { title, tagline, description, targetAudience, monetization, pricing, launchStrategy, marketScore, category } = body;

    if (!title || !tagline || !description) {
      return NextResponse.json({ error: 'title, tagline, and description are required.' }, { status: 400 });
    }

    // Auto-create a gap to link this manual opportunity to
    const gap = await prisma.gap.create({
      data: {
        title: `[Manual] ${title}`,
        description: description,
        category: category || 'SaaS',
        demandLevel: 'High',
      }
    });

    // Create the opportunity linked to the gap
    const opportunity = await prisma.opportunity.create({
      data: {
        title,
        tagline,
        description,
        targetAudience: targetAudience || 'Indie founders and SaaS builders',
        monetization: monetization || 'Subscription',
        mvpFeatures: 'Core feature 1\nCore feature 2\nCore feature 3',
        pricing: pricing || '$9/month starter, $29/month pro',
        launchStrategy: launchStrategy || 'Launch on Product Hunt, post in relevant subreddits.',
        marketScore: parseInt(marketScore) || 75,
        competition: 40,
        demand: 80,
        uniqueness: 75,
        profitability: 70,
        gapId: gap.id,
      }
    });

    return NextResponse.json({ success: true, opportunity });
  } catch (error: any) {
    console.error('Admin create error:', error);
    return NextResponse.json({ error: 'Server error', details: error.message }, { status: 500 });
  }
}
