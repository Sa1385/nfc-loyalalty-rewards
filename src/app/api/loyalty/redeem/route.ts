import { NextRequest, NextResponse } from 'next/server';
import { loyaltyPoints } from '@/lib/mock-data';

export async function POST(request: NextRequest) {
  try {
    const { userId, pointsToRedeem, rewardId, rewardName } = await request.json();
    
    const current = loyaltyPoints.get(userId);
    
    if (!current || current.points < pointsToRedeem) {
      return NextResponse.json(
        { error: 'Insufficient points' },
        { status: 400 }
      );
    }

    const newPoints = current.points - pointsToRedeem;
    const updated = { ...current, points: newPoints };
    
    loyaltyPoints.set(userId, updated);

    return NextResponse.json({
      success: true,
      remainingPoints: newPoints,
      redeemed: {
        rewardId,
        rewardName,
        pointsUsed: pointsToRedeem,
        redeemedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Redemption failed' },
      { status: 500 }
    );
  }
}