import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { rewards } from '@/db/schema';
import { eq, and, gte, lte, asc, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Parse query parameters
    const category = searchParams.get('category');
    const minPoints = searchParams.get('minPoints');
    const maxPoints = searchParams.get('maxPoints');
    const availableParam = searchParams.get('available');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    // Default to showing only available rewards unless explicitly set to false
    const available = availableParam === 'false' ? false : true;

    // Build conditions array
    const conditions = [];

    // Filter by availability
    conditions.push(eq(rewards.available, available));

    // Filter by category if provided
    if (category) {
      const validCategories = ['discount', 'food', 'service', 'gift-card', 'exclusive'];
      if (!validCategories.includes(category)) {
        return NextResponse.json(
          { 
            error: 'Invalid category. Must be one of: discount, food, service, gift-card, exclusive',
            code: 'INVALID_CATEGORY' 
          },
          { status: 400 }
        );
      }
      conditions.push(eq(rewards.category, category));
    }

    // Filter by minimum points if provided
    if (minPoints) {
      const minPointsValue = parseInt(minPoints);
      if (isNaN(minPointsValue) || minPointsValue < 0) {
        return NextResponse.json(
          { 
            error: 'minPoints must be a valid non-negative number',
            code: 'INVALID_MIN_POINTS' 
          },
          { status: 400 }
        );
      }
      conditions.push(gte(rewards.pointsRequired, minPointsValue));
    }

    // Filter by maximum points if provided
    if (maxPoints) {
      const maxPointsValue = parseInt(maxPoints);
      if (isNaN(maxPointsValue) || maxPointsValue < 0) {
        return NextResponse.json(
          { 
            error: 'maxPoints must be a valid non-negative number',
            code: 'INVALID_MAX_POINTS' 
          },
          { status: 400 }
        );
      }
      conditions.push(lte(rewards.pointsRequired, maxPointsValue));
    }

    // Validate minPoints is not greater than maxPoints
    if (minPoints && maxPoints) {
      const minPointsValue = parseInt(minPoints);
      const maxPointsValue = parseInt(maxPoints);
      if (minPointsValue > maxPointsValue) {
        return NextResponse.json(
          { 
            error: 'minPoints cannot be greater than maxPoints',
            code: 'INVALID_POINTS_RANGE' 
          },
          { status: 400 }
        );
      }
    }

    // Build where clause
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count for pagination
    const countQuery = whereClause
      ? db.select({ count: sql<number>`count(*)` }).from(rewards).where(whereClause)
      : db.select({ count: sql<number>`count(*)` }).from(rewards);
    
    const countResult = await countQuery;
    const total = Number(countResult[0]?.count ?? 0);

    // Fetch rewards with filters, ordering, and pagination
    let query = db.select().from(rewards);

    if (whereClause) {
      query = query.where(whereClause);
    }

    const rewardsList = await query
      .orderBy(asc(rewards.pointsRequired))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      rewards: rewardsList,
      total,
      limit,
      offset
    }, { status: 200 });

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}