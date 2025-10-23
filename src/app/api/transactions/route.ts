import { NextRequest, NextResponse } from 'next/server';

// Mock transactions database
const transactions = [
  { id: 'TX-001', userId: '1', merchantId: '2', amount: 89.99, points: 90, type: 'purchase', status: 'completed', date: '2025-01-15T10:30:00Z', items: 'Coffee & Pastries', nfcId: 'NFC-001' },
  { id: 'TX-002', userId: '1', merchantId: '2', amount: 45.50, points: 46, type: 'purchase', status: 'completed', date: '2025-01-14T14:20:00Z', items: 'Lunch Special', nfcId: 'NFC-001' },
  { id: 'TX-003', userId: '1', merchantId: '2', amount: 0, points: -500, type: 'redemption', status: 'completed', date: '2025-01-13T16:45:00Z', items: '$5 Off Coupon', nfcId: 'NFC-001' },
  { id: 'TX-004', userId: '3', merchantId: '2', amount: 120.00, points: 120, type: 'purchase', status: 'completed', date: '2025-01-12T11:00:00Z', items: 'Grocery Items', nfcId: 'NFC-002' },
  { id: 'TX-005', userId: '1', merchantId: '2', amount: 67.30, points: 67, type: 'purchase', status: 'completed', date: '2025-01-11T09:15:00Z', items: 'Electronics', nfcId: 'NFC-001' },
  { id: 'TX-006', userId: '4', merchantId: '2', amount: 34.99, points: 35, type: 'purchase', status: 'completed', date: '2025-01-10T15:30:00Z', items: 'Books', nfcId: 'NFC-003' },
  { id: 'TX-007', userId: '1', merchantId: '2', amount: 156.80, points: 157, type: 'purchase', status: 'completed', date: '2025-01-09T12:00:00Z', items: 'Clothing', nfcId: 'NFC-001' },
  { id: 'TX-008', userId: '3', merchantId: '2', amount: 0, points: -200, type: 'redemption', status: 'completed', date: '2025-01-08T10:30:00Z', items: 'Free Coffee', nfcId: 'NFC-002' },
];

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    const merchantId = request.nextUrl.searchParams.get('merchantId');
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10');

    let filtered = transactions;

    if (userId) {
      filtered = filtered.filter(t => t.userId === userId);
    }

    if (merchantId) {
      filtered = filtered.filter(t => t.merchantId === merchantId);
    }

    const sorted = filtered.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return NextResponse.json({
      transactions: sorted.slice(0, limit),
      total: filtered.length
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, merchantId, amount, items, nfcId } = await request.json();
    
    // Calculate points (1 point per dollar)
    const points = Math.floor(amount);
    
    const newTransaction = {
      id: `TX-${Date.now()}`,
      userId,
      merchantId,
      amount,
      points,
      type: 'purchase',
      status: 'completed',
      date: new Date().toISOString(),
      items,
      nfcId
    };

    transactions.unshift(newTransaction);

    return NextResponse.json({
      transaction: newTransaction,
      message: 'Transaction completed successfully'
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Transaction failed' },
      { status: 500 }
    );
  }
}
