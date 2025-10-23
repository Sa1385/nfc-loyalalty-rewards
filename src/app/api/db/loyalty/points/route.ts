import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { loyaltyPoints } from '@/db/schema';
import { eq } from 'drizzle-orm';

function calculateTier(lifetimePoints: number): string {
  if (lifetimePoints >= 5000) return 'Platinum';
  if (lifetimePoints >= 2000) return 'Gold';
  if (lifetimePoints >= 500) return 'Silver';
  return 'Bronze';
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId parameter is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    const userIdInt = parseInt(userId);
    if (isNaN(userIdInt)) {
      return NextResponse.json(
        { error: 'Valid userId is required', code: 'INVALID_USER_ID' },
        { status: 400 }
      );
    }

    const record = await db
      .select()
      .from(loyaltyPoints)
      .where(eq(loyaltyPoints.userId, userIdInt))
      .limit(1);

    if (record.length === 0) {
      return NextResponse.json(
        { error: 'Loyalty points not found for this user', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(record[0], { status: 200 });
  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, pointsToAdd, transactionId, operation = 'add' } = body;

    if (!userId || pointsToAdd === undefined || pointsToAdd === null) {
      return NextResponse.json(
        { error: 'userId and pointsToAdd are required', code: 'MISSING_REQUIRED_FIELDS' },
        { status: 400 }
      );
    }

    const userIdInt = parseInt(userId);
    const pointsToAddInt = parseInt(pointsToAdd);

    if (isNaN(userIdInt) || isNaN(pointsToAddInt)) {
      return NextResponse.json(
        { error: 'Valid userId and pointsToAdd are required', code: 'INVALID_INPUT' },
        { status: 400 }
      );
    }

    const existingRecord = await db
      .select()
      .from(loyaltyPoints)
      .where(eq(loyaltyPoints.userId, userIdInt))
      .limit(1);

    const currentTimestamp = new Date().toISOString();

    if (existingRecord.length === 0) {
      const initialPoints = Math.max(0, pointsToAddInt);
      const initialLifetimePoints = Math.max(0, pointsToAddInt);
      const initialTier = calculateTier(initialLifetimePoints);

      const newRecord = await db
        .insert(loyaltyPoints)
        .values({
          userId: userIdInt,
          points: initialPoints,
          tier: initialTier,
          lifetimePoints: initialLifetimePoints,
          updatedAt: currentTimestamp,
        })
        .returning();

      return NextResponse.json(
        {
          ...newRecord[0],
          pointsChanged: pointsToAddInt,
          operation: pointsToAddInt >= 0 ? 'add' : 'subtract',
          transactionId: transactionId || null,
        },
        { status: 201 }
      );
    }

    const current = existingRecord[0];
    const newPoints = current.points + pointsToAddInt;

    if (newPoints < 0) {
      return NextResponse.json(
        { error: 'Insufficient points for this operation', code: 'INSUFFICIENT_POINTS' },
        { status: 400 }
      );
    }

    const newLifetimePoints = pointsToAddInt > 0 
      ? current.lifetimePoints + pointsToAddInt 
      : current.lifetimePoints;

    const newTier = calculateTier(newLifetimePoints);

    const updatedRecord = await db
      .update(loyaltyPoints)
      .set({
        points: newPoints,
        tier: newTier,
        lifetimePoints: newLifetimePoints,
        updatedAt: currentTimestamp,
      })
      .where(eq(loyaltyPoints.userId, userIdInt))
      .returning();

    return NextResponse.json(
      {
        ...updatedRecord[0],
        pointsChanged: pointsToAddInt,
        operation: pointsToAddInt >= 0 ? 'add' : 'subtract',
        transactionId: transactionId || null,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}