import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { digitalWallets } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Validate ID is a valid integer
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        {
          error: 'Valid ID is required',
          code: 'INVALID_ID',
        },
        { status: 400 }
      );
    }

    const walletId = parseInt(id);

    // First, fetch the wallet to verify it exists and get its userId
    const wallet = await db
      .select()
      .from(digitalWallets)
      .where(eq(digitalWallets.id, walletId))
      .limit(1);

    if (wallet.length === 0) {
      return NextResponse.json(
        {
          error: 'Wallet not found',
          code: 'WALLET_NOT_FOUND',
        },
        { status: 404 }
      );
    }

    const targetUserId = wallet[0].userId;

    // Set all other wallets for this userId to isPrimary=false
    await db
      .update(digitalWallets)
      .set({ isPrimary: false })
      .where(eq(digitalWallets.userId, targetUserId));

    // Set the specified wallet to isPrimary=true
    const updatedWallet = await db
      .update(digitalWallets)
      .set({ isPrimary: true })
      .where(eq(digitalWallets.id, walletId))
      .returning();

    return NextResponse.json(updatedWallet[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error: ' + (error as Error).message,
      },
      { status: 500 }
    );
  }
}