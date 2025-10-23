import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { loyaltyPoints, rewards, transactions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, rewardId, merchantId = 1, nfcId = 'SYSTEM' } = body;

    // Validate required fields
    if (!userId || !rewardId) {
      return NextResponse.json(
        { 
          error: 'userId and rewardId are required',
          code: 'MISSING_REQUIRED_FIELDS'
        },
        { status: 400 }
      );
    }

    // Validate userId and rewardId are valid integers
    if (isNaN(parseInt(userId as string)) || isNaN(parseInt(rewardId as string))) {
      return NextResponse.json(
        { 
          error: 'userId and rewardId must be valid numbers',
          code: 'INVALID_ID_FORMAT'
        },
        { status: 400 }
      );
    }

    const userIdNum = parseInt(userId as string);
    const rewardIdNum = parseInt(rewardId as string);
    const merchantIdNum = parseInt(merchantId as string);

    // Fetch the reward
    const rewardResult = await db
      .select()
      .from(rewards)
      .where(eq(rewards.id, rewardIdNum))
      .limit(1);

    if (rewardResult.length === 0) {
      return NextResponse.json(
        { 
          error: 'Reward not found or unavailable',
          code: 'REWARD_NOT_FOUND'
        },
        { status: 404 }
      );
    }

    const reward = rewardResult[0];

    // Check if reward is available
    if (!reward.available) {
      return NextResponse.json(
        { 
          error: 'Reward not found or unavailable',
          code: 'REWARD_UNAVAILABLE'
        },
        { status: 404 }
      );
    }

    // Fetch user's loyalty points
    const loyaltyPointsResult = await db
      .select()
      .from(loyaltyPoints)
      .where(eq(loyaltyPoints.userId, userIdNum))
      .limit(1);

    if (loyaltyPointsResult.length === 0) {
      return NextResponse.json(
        { 
          error: 'No loyalty points found for this user',
          code: 'NO_LOYALTY_POINTS'
        },
        { status: 400 }
      );
    }

    const userLoyaltyPoints = loyaltyPointsResult[0];

    // Check if user has enough points
    if (userLoyaltyPoints.points < reward.pointsRequired) {
      return NextResponse.json(
        { 
          error: 'Insufficient points to redeem this reward',
          code: 'INSUFFICIENT_POINTS'
        },
        { status: 400 }
      );
    }

    // Create redemption transaction
    const redemptionTransaction = await db
      .insert(transactions)
      .values({
        userId: userIdNum,
        merchantId: merchantIdNum,
        amount: 0,
        points: -reward.pointsRequired,
        type: 'redemption',
        status: 'completed',
        items: reward.name,
        nfcId: nfcId,
        createdAt: new Date().toISOString(),
      })
      .returning();

    // Calculate new points and tier
    const newPoints = userLoyaltyPoints.points - reward.pointsRequired;
    let newTier = 'Bronze';
    
    if (newPoints >= 5000) {
      newTier = 'Platinum';
    } else if (newPoints >= 2000) {
      newTier = 'Gold';
    } else if (newPoints >= 500) {
      newTier = 'Silver';
    }

    // Update loyalty points
    const updatedLoyaltyPoints = await db
      .update(loyaltyPoints)
      .set({
        points: newPoints,
        tier: newTier,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(loyaltyPoints.userId, userIdNum))
      .returning();

    // Return success response
    return NextResponse.json(
      {
        success: true,
        redemption: {
          transactionId: redemptionTransaction[0].id,
          rewardId: reward.id,
          rewardName: reward.name,
          pointsRedeemed: reward.pointsRequired,
          redeemedAt: redemptionTransaction[0].createdAt,
        },
        remainingPoints: updatedLoyaltyPoints[0].points,
        currentTier: updatedLoyaltyPoints[0].tier,
        message: 'Reward redeemed successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error as Error).message 
      },
      { status: 500 }
    );
  }
}