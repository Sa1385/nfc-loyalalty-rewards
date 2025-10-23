import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { transactions, loyaltyPoints } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const merchantId = searchParams.get('merchantId');
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '10'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    // Build filter conditions
    const conditions = [];
    
    if (userId) {
      const userIdNum = parseInt(userId);
      if (!isNaN(userIdNum)) {
        conditions.push(eq(transactions.userId, userIdNum));
      }
    }
    
    if (merchantId) {
      const merchantIdNum = parseInt(merchantId);
      if (!isNaN(merchantIdNum)) {
        conditions.push(eq(transactions.merchantId, merchantIdNum));
      }
    }
    
    if (type && (type === 'purchase' || type === 'redemption')) {
      conditions.push(eq(transactions.type, type));
    }
    
    if (status && ['completed', 'pending', 'failed'].includes(status)) {
      conditions.push(eq(transactions.status, status));
    }

    // Build query
    let query = db.select().from(transactions);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    // Execute query with pagination and ordering
    const results = await query
      .orderBy(desc(transactions.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count for pagination
    let countQuery = db.select().from(transactions);
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    const totalResults = await countQuery;
    const total = totalResults.length;

    return NextResponse.json({
      transactions: results,
      total,
      limit,
      offset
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
    const { userId, merchantId, amount, items, nfcId, type, status } = body;

    // Validate required fields
    if (!userId || !merchantId || !amount || !items || !nfcId) {
      return NextResponse.json({ 
        error: 'userId, merchantId, amount, items, and nfcId are required',
        code: 'MISSING_REQUIRED_FIELDS'
      }, { status: 400 });
    }

    // Validate numeric fields
    if (typeof userId !== 'number' || typeof merchantId !== 'number' || typeof amount !== 'number') {
      return NextResponse.json({ 
        error: 'userId, merchantId, and amount must be numbers',
        code: 'INVALID_FIELD_TYPE'
      }, { status: 400 });
    }

    if (amount <= 0) {
      return NextResponse.json({ 
        error: 'Amount must be greater than 0',
        code: 'INVALID_AMOUNT'
      }, { status: 400 });
    }

    // Set defaults
    const transactionType = type || 'purchase';
    const transactionStatus = status || 'completed';

    // Validate type
    if (!['purchase', 'redemption'].includes(transactionType)) {
      return NextResponse.json({ 
        error: 'Type must be either "purchase" or "redemption"',
        code: 'INVALID_TYPE'
      }, { status: 400 });
    }

    // Validate status
    if (!['completed', 'pending', 'failed'].includes(transactionStatus)) {
      return NextResponse.json({ 
        error: 'Status must be "completed", "pending", or "failed"',
        code: 'INVALID_STATUS'
      }, { status: 400 });
    }

    // Calculate points for purchases
    const points = transactionType === 'purchase' ? Math.floor(amount) : (body.points || 0);

    // Create transaction
    const newTransaction = await db.insert(transactions)
      .values({
        userId,
        merchantId,
        amount,
        points,
        type: transactionType,
        status: transactionStatus,
        items,
        nfcId,
        createdAt: new Date().toISOString()
      })
      .returning();

    let loyaltyUpdated = false;

    // Update loyalty points if it's a completed purchase
    if (transactionType === 'purchase' && transactionStatus === 'completed' && points > 0) {
      try {
        // Check if user has loyalty points record
        const existingLoyalty = await db.select()
          .from(loyaltyPoints)
          .where(eq(loyaltyPoints.userId, userId))
          .limit(1);

        if (existingLoyalty.length > 0) {
          // Update existing record
          const currentPoints = existingLoyalty[0].points;
          const currentLifetimePoints = existingLoyalty[0].lifetimePoints;
          const newPoints = currentPoints + points;
          const newLifetimePoints = currentLifetimePoints + points;

          // Calculate tier based on lifetime points
          let tier = 'Bronze';
          if (newLifetimePoints >= 5000) {
            tier = 'Platinum';
          } else if (newLifetimePoints >= 2000) {
            tier = 'Gold';
          } else if (newLifetimePoints >= 500) {
            tier = 'Silver';
          }

          await db.update(loyaltyPoints)
            .set({
              points: newPoints,
              lifetimePoints: newLifetimePoints,
              tier,
              updatedAt: new Date().toISOString()
            })
            .where(eq(loyaltyPoints.userId, userId));

          loyaltyUpdated = true;
        } else {
          // Create new loyalty points record
          let tier = 'Bronze';
          if (points >= 5000) {
            tier = 'Platinum';
          } else if (points >= 2000) {
            tier = 'Gold';
          } else if (points >= 500) {
            tier = 'Silver';
          }

          await db.insert(loyaltyPoints)
            .values({
              userId,
              points,
              lifetimePoints: points,
              tier,
              updatedAt: new Date().toISOString()
            });

          loyaltyUpdated = true;
        }
      } catch (loyaltyError) {
        console.error('Loyalty points update error:', loyaltyError);
        // Continue even if loyalty update fails - transaction was created
      }
    }

    return NextResponse.json({
      transaction: newTransaction[0],
      message: 'Transaction created successfully',
      loyaltyUpdated
    }, { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}