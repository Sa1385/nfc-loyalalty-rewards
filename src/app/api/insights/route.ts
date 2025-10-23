import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { aiInsights } from '@/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

const VALID_INSIGHT_TYPES = [
  'spending_pattern',
  'reward_recommendation',
  'savings_opportunity',
  'tier_progress',
  'merchant_suggestion'
];

const VALID_PRIORITIES = ['high', 'medium', 'low'];

const PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const isReadParam = searchParams.get('isRead');
    const insightType = searchParams.get('insightType');
    const priority = searchParams.get('priority');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    if (!userId || isNaN(parseInt(userId))) {
      return NextResponse.json({
        error: 'Valid userId is required',
        code: 'INVALID_USER_ID'
      }, { status: 400 });
    }

    if (insightType && !VALID_INSIGHT_TYPES.includes(insightType)) {
      return NextResponse.json({
        error: `Invalid insight type. Must be one of: ${VALID_INSIGHT_TYPES.join(', ')}`,
        code: 'INVALID_INSIGHT_TYPE'
      }, { status: 400 });
    }

    if (priority && !VALID_PRIORITIES.includes(priority)) {
      return NextResponse.json({
        error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
        code: 'INVALID_PRIORITY'
      }, { status: 400 });
    }

    const conditions = [eq(aiInsights.userId, parseInt(userId))];

    if (isReadParam !== null) {
      const isRead = isReadParam === 'true';
      conditions.push(eq(aiInsights.isRead, isRead));
    }

    if (insightType) {
      conditions.push(eq(aiInsights.insightType, insightType));
    }

    if (priority) {
      conditions.push(eq(aiInsights.priority, priority));
    }

    const whereCondition = conditions.length > 1 ? and(...conditions) : conditions[0];

    const totalResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiInsights)
      .where(whereCondition);

    const total = Number(totalResult[0]?.count ?? 0);

    const results = await db
      .select()
      .from(aiInsights)
      .where(whereCondition)
      .orderBy(
        sql`CASE 
          WHEN ${aiInsights.priority} = 'high' THEN 1
          WHEN ${aiInsights.priority} = 'medium' THEN 2
          WHEN ${aiInsights.priority} = 'low' THEN 3
          ELSE 4
        END`,
        desc(aiInsights.createdAt)
      )
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data: results,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    }, { status: 200 });

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({
      error: 'Internal server error: ' + (error as Error).message
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      insightType,
      title,
      description,
      actionItems,
      confidenceScore,
      priority,
      isRead
    } = body;

    if (!userId || !insightType || !title || !description || !actionItems || confidenceScore === undefined || !priority) {
      return NextResponse.json({
        error: 'Missing required fields: userId, insightType, title, description, actionItems, confidenceScore, priority',
        code: 'MISSING_REQUIRED_FIELDS'
      }, { status: 400 });
    }

    if (isNaN(parseInt(userId))) {
      return NextResponse.json({
        error: 'userId must be a valid integer',
        code: 'INVALID_USER_ID'
      }, { status: 400 });
    }

    if (!VALID_INSIGHT_TYPES.includes(insightType)) {
      return NextResponse.json({
        error: `Invalid insight type. Must be one of: ${VALID_INSIGHT_TYPES.join(', ')}`,
        code: 'INVALID_INSIGHT_TYPE'
      }, { status: 400 });
    }

    if (!VALID_PRIORITIES.includes(priority)) {
      return NextResponse.json({
        error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
        code: 'INVALID_PRIORITY'
      }, { status: 400 });
    }

    if (typeof confidenceScore !== 'number' || confidenceScore < 0.0 || confidenceScore > 1.0) {
      return NextResponse.json({
        error: 'confidenceScore must be a number between 0.0 and 1.0',
        code: 'INVALID_CONFIDENCE_SCORE'
      }, { status: 400 });
    }

    let parsedActionItems: string;
    try {
      if (typeof actionItems === 'string') {
        JSON.parse(actionItems);
        parsedActionItems = actionItems;
      } else if (Array.isArray(actionItems)) {
        parsedActionItems = JSON.stringify(actionItems);
      } else {
        throw new Error('Invalid format');
      }
    } catch (e) {
      return NextResponse.json({
        error: 'actionItems must be a valid JSON array or JSON array string',
        code: 'INVALID_ACTION_ITEMS'
      }, { status: 400 });
    }

    const newInsight = await db.insert(aiInsights).values({
      userId: parseInt(userId),
      insightType: insightType.trim(),
      title: title.trim(),
      description: description.trim(),
      actionItems: parsedActionItems,
      confidenceScore: parseFloat(confidenceScore.toString()),
      priority: priority.trim(),
      isRead: isRead ?? false,
      createdAt: new Date().toISOString()
    }).returning();

    return NextResponse.json(newInsight[0], { status: 201 });

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({
      error: 'Internal server error: ' + (error as Error).message
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({
        error: 'Valid id is required',
        code: 'INVALID_ID'
      }, { status: 400 });
    }

    const existingInsight = await db
      .select()
      .from(aiInsights)
      .where(eq(aiInsights.id, parseInt(id)))
      .limit(1);

    if (existingInsight.length === 0) {
      return NextResponse.json({
        error: 'Insight not found',
        code: 'INSIGHT_NOT_FOUND'
      }, { status: 404 });
    }

    const deleted = await db
      .delete(aiInsights)
      .where(eq(aiInsights.id, parseInt(id)))
      .returning();

    return NextResponse.json({
      message: 'Insight deleted successfully',
      insight: deleted[0]
    }, { status: 200 });

  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({
      error: 'Internal server error: ' + (error as Error).message
    }, { status: 500 });
  }
}