import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { transactions, users, loyaltyPoints } from '@/db/schema';
import { eq, and, gte, lte, desc, sql, count, sum } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const userId = searchParams.get('userId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const period = searchParams.get('period');

    // Validate type parameter
    if (!type || (type !== 'merchant' && type !== 'customer')) {
      return NextResponse.json({ 
        error: 'type parameter is required (merchant or customer)',
        code: 'INVALID_TYPE' 
      }, { status: 400 });
    }

    // Validate userId requirement
    if (!userId) {
      return NextResponse.json({ 
        error: 'userId is required for this analytics type',
        code: 'USER_ID_REQUIRED' 
      }, { status: 400 });
    }

    const userIdInt = parseInt(userId);
    if (isNaN(userIdInt)) {
      return NextResponse.json({ 
        error: 'Valid userId is required',
        code: 'INVALID_USER_ID' 
      }, { status: 400 });
    }

    // Calculate date range
    let calculatedStartDate: string | null = null;
    let calculatedEndDate: string | null = null;

    if (period) {
      const now = new Date();
      calculatedEndDate = now.toISOString();
      
      switch (period) {
        case '7d':
          now.setDate(now.getDate() - 7);
          break;
        case '30d':
          now.setDate(now.getDate() - 30);
          break;
        case '90d':
          now.setDate(now.getDate() - 90);
          break;
      }
      calculatedStartDate = now.toISOString();
    } else {
      calculatedStartDate = startDate;
      calculatedEndDate = endDate;
    }

    if (type === 'merchant') {
      return await getMerchantAnalytics(userIdInt, calculatedStartDate, calculatedEndDate);
    } else {
      return await getCustomerAnalytics(userIdInt, calculatedStartDate, calculatedEndDate);
    }
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}

async function getMerchantAnalytics(merchantId: number, startDate: string | null, endDate: string | null) {
  try {
    // Build date filter conditions
    const dateConditions = [];
    dateConditions.push(eq(transactions.merchantId, merchantId));
    
    if (startDate) {
      dateConditions.push(gte(transactions.createdAt, startDate));
    }
    if (endDate) {
      dateConditions.push(lte(transactions.createdAt, endDate));
    }

    const whereCondition = dateConditions.length > 1 ? and(...dateConditions) : dateConditions[0];

    // Fetch all transactions for the merchant
    const allTransactions = await db.select()
      .from(transactions)
      .where(whereCondition);

    // Calculate overview metrics
    const purchaseTransactions = allTransactions.filter(t => t.type === 'purchase');
    const redemptionTransactions = allTransactions.filter(t => t.type === 'redemption');
    
    const totalTransactions = allTransactions.length;
    const totalRevenue = purchaseTransactions.reduce((sum, t) => sum + t.amount, 0);
    const activeCustomers = new Set(allTransactions.map(t => t.userId)).size;
    const avgTransactionValue = totalTransactions > 0 ? totalRevenue / purchaseTransactions.length : 0;
    const pointsIssued = purchaseTransactions.reduce((sum, t) => sum + t.points, 0);
    const pointsRedeemed = Math.abs(redemptionTransactions.reduce((sum, t) => sum + t.points, 0));

    // Daily transactions breakdown (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentTransactions = allTransactions.filter(t => 
      new Date(t.createdAt) >= sevenDaysAgo
    );

    const dailyMap = new Map<string, { transactions: number; revenue: number; points: number }>();
    
    recentTransactions.forEach(t => {
      const date = t.createdAt.split('T')[0];
      const existing = dailyMap.get(date) || { transactions: 0, revenue: 0, points: 0 };
      
      existing.transactions += 1;
      existing.revenue += t.type === 'purchase' ? t.amount : 0;
      existing.points += t.type === 'purchase' ? t.points : 0;
      
      dailyMap.set(date, existing);
    });

    const dailyTransactions = Array.from(dailyMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Revenue by category (simple parsing from items field)
    const categoryMap = new Map<string, number>();
    
    purchaseTransactions.forEach(t => {
      const items = t.items.toLowerCase();
      let category = 'Other';
      
      if (items.includes('coffee') || items.includes('food') || items.includes('pastries') || items.includes('lunch') || items.includes('dessert')) {
        category = 'Food & Beverage';
      } else if (items.includes('electronics') || items.includes('phone') || items.includes('computer')) {
        category = 'Electronics';
      } else if (items.includes('clothing') || items.includes('fashion') || items.includes('apparel')) {
        category = 'Clothing';
      } else if (items.includes('book') || items.includes('media')) {
        category = 'Books & Media';
      } else if (items.includes('grocery') || items.includes('groceries')) {
        category = 'Grocery';
      }
      
      categoryMap.set(category, (categoryMap.get(category) || 0) + t.amount);
    });

    const totalCategoryRevenue = Array.from(categoryMap.values()).reduce((sum, val) => sum + val, 0);
    const revenueByCategory = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalCategoryRevenue > 0 ? (amount / totalCategoryRevenue) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    // Top customers
    const customerMap = new Map<number, { transactions: number; totalSpent: number; points: number }>();
    
    allTransactions.forEach(t => {
      const existing = customerMap.get(t.userId) || { transactions: 0, totalSpent: 0, points: 0 };
      
      existing.transactions += 1;
      existing.totalSpent += t.type === 'purchase' ? t.amount : 0;
      existing.points += t.type === 'purchase' ? t.points : 0;
      
      customerMap.set(t.userId, existing);
    });

    const topCustomerIds = Array.from(customerMap.entries())
      .sort((a, b) => b[1].totalSpent - a[1].totalSpent)
      .slice(0, 5)
      .map(([userId]) => userId);

    // Fetch customer details
    const topCustomers = [];
    for (const userId of topCustomerIds) {
      const userDetails = await db.select({
        id: users.id,
        name: users.name
      })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      
      const customerData = customerMap.get(userId)!;
      
      topCustomers.push({
        id: userId,
        name: userDetails[0]?.name || 'Unknown',
        transactions: customerData.transactions,
        totalSpent: customerData.totalSpent,
        points: customerData.points
      });
    }

    // Points analytics
    const redemptionRate = pointsIssued > 0 ? (pointsRedeemed / pointsIssued) * 100 : 0;
    const avgPointsPerTransaction = purchaseTransactions.length > 0 ? pointsIssued / purchaseTransactions.length : 0;

    return NextResponse.json({
      overview: {
        totalTransactions,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        activeCustomers,
        avgTransactionValue: Math.round(avgTransactionValue * 100) / 100,
        pointsIssued,
        pointsRedeemed
      },
      dailyTransactions: dailyTransactions.map(d => ({
        ...d,
        revenue: Math.round(d.revenue * 100) / 100
      })),
      revenueByCategory: revenueByCategory.map(c => ({
        ...c,
        amount: Math.round(c.amount * 100) / 100,
        percentage: Math.round(c.percentage * 100) / 100
      })),
      topCustomers: topCustomers.map(c => ({
        ...c,
        totalSpent: Math.round(c.totalSpent * 100) / 100
      })),
      pointsAnalytics: {
        totalIssued: pointsIssued,
        totalRedeemed: pointsRedeemed,
        redemptionRate: Math.round(redemptionRate * 100) / 100,
        avgPointsPerTransaction: Math.round(avgPointsPerTransaction * 100) / 100
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Merchant analytics error:', error);
    throw error;
  }
}

async function getCustomerAnalytics(userId: number, startDate: string | null, endDate: string | null) {
  try {
    // Build date filter conditions
    const dateConditions = [];
    dateConditions.push(eq(transactions.userId, userId));
    
    if (startDate) {
      dateConditions.push(gte(transactions.createdAt, startDate));
    }
    if (endDate) {
      dateConditions.push(lte(transactions.createdAt, endDate));
    }

    const whereCondition = dateConditions.length > 1 ? and(...dateConditions) : dateConditions[0];

    // Fetch all transactions for the customer
    const allTransactions = await db.select()
      .from(transactions)
      .where(whereCondition);

    // Spending by month (last 12 months)
    const monthMap = new Map<string, number>();
    
    allTransactions
      .filter(t => t.type === 'purchase')
      .forEach(t => {
        const date = new Date(t.createdAt);
        const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
        monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + t.amount);
      });

    const spendingByMonth = Array.from(monthMap.entries())
      .map(([month, amount]) => ({ month, amount: Math.round(amount * 100) / 100 }));

    // Points history by month
    const pointsMonthMap = new Map<string, { earned: number; redeemed: number }>();
    
    allTransactions.forEach(t => {
      const date = new Date(t.createdAt);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      const existing = pointsMonthMap.get(monthKey) || { earned: 0, redeemed: 0 };
      
      if (t.type === 'purchase') {
        existing.earned += t.points;
      } else if (t.type === 'redemption') {
        existing.redeemed += Math.abs(t.points);
      }
      
      pointsMonthMap.set(monthKey, existing);
    });

    const pointsHistory = Array.from(pointsMonthMap.entries())
      .map(([month, data]) => ({ month, ...data }));

    // Category breakdown (simple parsing)
    const categoryMap = new Map<string, number>();
    
    allTransactions
      .filter(t => t.type === 'purchase')
      .forEach(t => {
        const items = t.items.toLowerCase();
        let category = 'Other';
        
        if (items.includes('coffee') || items.includes('food') || items.includes('pastries') || items.includes('lunch') || items.includes('dessert')) {
          category = 'Food & Beverage';
        } else if (items.includes('electronics') || items.includes('phone') || items.includes('computer')) {
          category = 'Electronics';
        } else if (items.includes('clothing') || items.includes('fashion') || items.includes('apparel')) {
          category = 'Clothing';
        } else if (items.includes('book') || items.includes('media')) {
          category = 'Books & Media';
        } else if (items.includes('grocery') || items.includes('groceries')) {
          category = 'Grocery';
        }
        
        categoryMap.set(category, (categoryMap.get(category) || 0) + t.amount);
      });

    const totalCategoryAmount = Array.from(categoryMap.values()).reduce((sum, val) => sum + val, 0);
    const categoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        percentage: totalCategoryAmount > 0 ? Math.round((amount / totalCategoryAmount) * 10000) / 100 : 0,
        amount: Math.round(amount * 100) / 100
      }))
      .sort((a, b) => b.amount - a.amount);

    return NextResponse.json({
      spendingByMonth,
      pointsHistory,
      categoryBreakdown
    }, { status: 200 });
  } catch (error) {
    console.error('Customer analytics error:', error);
    throw error;
  }
}