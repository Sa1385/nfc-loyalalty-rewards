import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const type = request.nextUrl.searchParams.get('type') || 'merchant';
    const userId = request.nextUrl.searchParams.get('userId');

    if (type === 'merchant') {
      // Merchant analytics
      return NextResponse.json({
        overview: {
          totalTransactions: 2847,
          totalRevenue: 45678.90,
          activeCustomers: 1234,
          avgTransactionValue: 36.50,
          pointsIssued: 45679,
          pointsRedeemed: 12340
        },
        dailyTransactions: [
          { date: '2025-01-09', transactions: 145, revenue: 5234.50, points: 5235 },
          { date: '2025-01-10', transactions: 167, revenue: 6123.20, points: 6123 },
          { date: '2025-01-11', transactions: 189, revenue: 6890.80, points: 6891 },
          { date: '2025-01-12', transactions: 156, revenue: 5678.40, points: 5678 },
          { date: '2025-01-13', transactions: 178, revenue: 6234.70, points: 6235 },
          { date: '2025-01-14', transactions: 201, revenue: 7345.60, points: 7346 },
          { date: '2025-01-15', transactions: 223, revenue: 8171.70, points: 8172 }
        ],
        revenueByCategory: [
          { category: 'Food & Beverage', amount: 18456.30, percentage: 40.4 },
          { category: 'Electronics', amount: 13702.23, percentage: 30.0 },
          { category: 'Clothing', amount: 9135.78, percentage: 20.0 },
          { category: 'Books & Media', amount: 2284.39, percentage: 5.0 },
          { category: 'Other', amount: 2100.20, percentage: 4.6 }
        ],
        topCustomers: [
          { id: '1', name: 'John Doe', transactions: 45, totalSpent: 2345.60, points: 2450 },
          { id: '3', name: 'Sarah Chen', transactions: 32, totalSpent: 1678.90, points: 1200 },
          { id: '4', name: 'Mike Johnson', transactions: 21, totalSpent: 987.50, points: 450 }
        ],
        pointsAnalytics: {
          totalIssued: 45679,
          totalRedeemed: 12340,
          redemptionRate: 27.0,
          avgPointsPerTransaction: 35
        }
      });
    } else {
      // Customer analytics
      return NextResponse.json({
        spendingByMonth: [
          { month: 'Jul', amount: 234.50 },
          { month: 'Aug', amount: 456.80 },
          { month: 'Sep', amount: 389.20 },
          { month: 'Oct', amount: 567.90 },
          { month: 'Nov', amount: 678.40 },
          { month: 'Dec', amount: 789.30 },
          { month: 'Jan', amount: 459.60 }
        ],
        pointsHistory: [
          { month: 'Jul', earned: 235, redeemed: 0 },
          { month: 'Aug', earned: 457, redeemed: 100 },
          { month: 'Sep', earned: 389, redeemed: 0 },
          { month: 'Oct', earned: 568, redeemed: 200 },
          { month: 'Nov', earned: 678, redeemed: 0 },
          { month: 'Dec', earned: 789, redeemed: 500 },
          { month: 'Jan', earned: 460, redeemed: 0 }
        ],
        categoryBreakdown: [
          { category: 'Food & Beverage', percentage: 45, amount: 1234.50 },
          { category: 'Electronics', percentage: 25, amount: 685.40 },
          { category: 'Clothing', percentage: 20, amount: 548.30 },
          { category: 'Other', percentage: 10, amount: 274.15 }
        ]
      });
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
