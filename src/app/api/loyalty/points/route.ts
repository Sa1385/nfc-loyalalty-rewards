import { NextRequest, NextResponse } from 'next/server';
import { loyaltyPoints } from '@/lib/mock-data';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id') || '1';
    
    const points = loyaltyPoints.get(userId) || {
      userId,
      points: 0,
      tier: 'Bronze',
      lifetimePoints: 0
    };

    return NextResponse.json(points);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch points' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, pointsToAdd, transactionId } = await request.json();
    
    const current = loyaltyPoints.get(userId) || {
      userId,
      points: 0,
      tier: 'Bronze',
      lifetimePoints: 0
    };

    const newPoints = current.points + pointsToAdd;
    const newLifetimePoints = current.lifetimePoints + pointsToAdd;
    
    // Determine tier based on lifetime points
    let tier = 'Bronze';
    if (newLifetimePoints >= 5000) tier = 'Platinum';
    else if (newLifetimePoints >= 2000) tier = 'Gold';
    else if (newLifetimePoints >= 500) tier = 'Silver';

    const updated = {
      userId,
      points: newPoints,
      tier,
      lifetimePoints: newLifetimePoints
    };

    loyaltyPoints.set(userId, updated);

    return NextResponse.json({
      ...updated,
      added: pointsToAdd,
      transactionId
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to add points' },
      { status: 500 }
    );
  }
}