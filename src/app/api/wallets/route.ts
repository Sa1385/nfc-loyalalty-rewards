import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { digitalWallets } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

const VALID_WALLET_TYPES = ['apple_pay', 'google_pay', 'samsung_pay'];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, walletType, walletToken, lastFourDigits, isPrimary, isActive } = body;

    // Validate required fields
    if (!userId || !walletType || !walletToken || !lastFourDigits) {
      return NextResponse.json(
        { 
          error: 'Missing required fields: userId, walletType, walletToken, lastFourDigits',
          code: 'MISSING_REQUIRED_FIELDS'
        },
        { status: 400 }
      );
    }

    // Validate userId is a valid integer
    if (isNaN(parseInt(userId))) {
      return NextResponse.json(
        { 
          error: 'Invalid userId: must be a valid integer',
          code: 'INVALID_USER_ID'
        },
        { status: 400 }
      );
    }

    // Validate walletType
    if (!VALID_WALLET_TYPES.includes(walletType)) {
      return NextResponse.json(
        { 
          error: `Invalid walletType: must be one of ${VALID_WALLET_TYPES.join(', ')}`,
          code: 'INVALID_WALLET_TYPE'
        },
        { status: 400 }
      );
    }

    // Validate lastFourDigits
    if (!/^\d{4}$/.test(lastFourDigits)) {
      return NextResponse.json(
        { 
          error: 'Invalid lastFourDigits: must be exactly 4 digits',
          code: 'INVALID_LAST_FOUR_DIGITS'
        },
        { status: 400 }
      );
    }

    // If isPrimary is true, set all other wallets for this user to isPrimary=false
    if (isPrimary === true) {
      await db.update(digitalWallets)
        .set({ isPrimary: false })
        .where(eq(digitalWallets.userId, parseInt(userId)));
    }

    // Create new wallet
    const newWallet = await db.insert(digitalWallets)
      .values({
        userId: parseInt(userId),
        walletType: walletType.trim(),
        walletToken: walletToken.trim(),
        lastFourDigits: lastFourDigits.trim(),
        isPrimary: isPrimary === true,
        isActive: isActive !== undefined ? isActive : true,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newWallet[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const isActive = searchParams.get('isActive');

    // Validate userId is provided
    if (!userId) {
      return NextResponse.json(
        { 
          error: 'Missing required query parameter: userId',
          code: 'INVALID_USER_ID'
        },
        { status: 400 }
      );
    }

    // Validate userId is a valid integer
    if (isNaN(parseInt(userId))) {
      return NextResponse.json(
        { 
          error: 'Invalid userId: must be a valid integer',
          code: 'INVALID_USER_ID'
        },
        { status: 400 }
      );
    }

    // Build query conditions
    let conditions = [eq(digitalWallets.userId, parseInt(userId))];

    // Add isActive filter if provided
    if (isActive !== null) {
      const isActiveBoolean = isActive === 'true';
      conditions.push(eq(digitalWallets.isActive, isActiveBoolean));
    }

    // Execute query with filters and ordering
    const wallets = await db.select()
      .from(digitalWallets)
      .where(and(...conditions))
      .orderBy(desc(digitalWallets.isPrimary), desc(digitalWallets.createdAt));

    return NextResponse.json({
      wallets,
      total: wallets.length
    }, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // Validate ID is provided
    if (!id) {
      return NextResponse.json(
        { 
          error: 'Missing required query parameter: id',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Validate ID is a valid integer
    if (isNaN(parseInt(id))) {
      return NextResponse.json(
        { 
          error: 'Invalid id: must be a valid integer',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Check if wallet exists
    const existingWallet = await db.select()
      .from(digitalWallets)
      .where(eq(digitalWallets.id, parseInt(id)))
      .limit(1);

    if (existingWallet.length === 0) {
      return NextResponse.json(
        { 
          error: 'Wallet not found',
          code: 'WALLET_NOT_FOUND'
        },
        { status: 404 }
      );
    }

    // Delete wallet
    const deleted = await db.delete(digitalWallets)
      .where(eq(digitalWallets.id, parseInt(id)))
      .returning();

    return NextResponse.json({
      message: 'Wallet deleted successfully',
      wallet: deleted[0]
    }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}