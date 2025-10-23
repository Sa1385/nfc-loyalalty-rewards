import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { aiInsights } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const insightId = parseInt(id);

    const existingInsight = await db
      .select()
      .from(aiInsights)
      .where(eq(aiInsights.id, insightId))
      .limit(1);

    if (existingInsight.length === 0) {
      return NextResponse.json(
        { error: 'Insight not found', code: 'INSIGHT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const updatedInsight = await db
      .update(aiInsights)
      .set({
        isRead: true,
      })
      .where(eq(aiInsights.id, insightId))
      .returning();

    if (updatedInsight.length === 0) {
      return NextResponse.json(
        { error: 'Insight not found', code: 'INSIGHT_NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedInsight[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}