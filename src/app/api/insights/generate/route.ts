import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { transactions, loyaltyPoints, aiInsights, rewards } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface TransactionItem {
  name: string;
  category: string;
  price: number;
}

interface CategorySpending {
  [key: string]: number;
}

interface GeneratedInsight {
  insightType: string;
  title: string;
  description: string;
  actionItems: string;
  confidenceScore: number;
  priority: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    // Validate userId
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    const parsedUserId = parseInt(userId);
    if (isNaN(parsedUserId)) {
      return NextResponse.json(
        { error: 'Valid user ID is required', code: 'INVALID_USER_ID' },
        { status: 400 }
      );
    }

    // Fetch user's transaction history
    const userTransactions = await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, parsedUserId));

    if (userTransactions.length === 0) {
      return NextResponse.json(
        { error: 'No transaction history found for this user', code: 'NO_TRANSACTION_HISTORY' },
        { status: 400 }
      );
    }

    // Fetch user's loyalty points data
    const userLoyalty = await db
      .select()
      .from(loyaltyPoints)
      .where(eq(loyaltyPoints.userId, parsedUserId))
      .limit(1);

    const loyaltyData = userLoyalty[0] || {
      points: 0,
      tier: 'Bronze',
      lifetimePoints: 0,
    };

    // Fetch available rewards
    const availableRewards = await db
      .select()
      .from(rewards)
      .where(eq(rewards.available, true));

    // Generate insights
    const insights: GeneratedInsight[] = [];

    // 1. SPENDING PATTERN ANALYSIS
    const categorySpending: CategorySpending = {};
    let totalSpent = 0;

    userTransactions.forEach((transaction) => {
      try {
        const items: TransactionItem[] = JSON.parse(transaction.items);
        items.forEach((item) => {
          const category = item.category || 'Other';
          categorySpending[category] = (categorySpending[category] || 0) + item.price;
          totalSpent += item.price;
        });
      } catch (e) {
        // Skip invalid JSON
      }
    });

    // Find dominant categories
    const categoryPercentages = Object.entries(categorySpending).map(([category, amount]) => ({
      category,
      amount,
      percentage: (amount / totalSpent) * 100,
    }));

    categoryPercentages.sort((a, b) => b.percentage - a.percentage);

    if (categoryPercentages.length > 0 && categoryPercentages[0].percentage > 30) {
      const topCategory = categoryPercentages[0];
      const priority = topCategory.percentage > 50 ? 'high' : 'medium';
      const confidenceScore = Math.min(0.95, 0.8 + (userTransactions.length / 100) * 0.15);

      insights.push({
        insightType: 'spending_pattern',
        title: `${topCategory.category} Spending Dominance`,
        description: `You spend ${topCategory.percentage.toFixed(0)}% on ${topCategory.category} - consider our specialized rewards program for 2x points in this category`,
        actionItems: JSON.stringify([
          'View category-specific rewards',
          'Track spending by category',
          'Set spending goals',
        ]),
        confidenceScore: parseFloat(confidenceScore.toFixed(2)),
        priority,
      });
    }

    // 2. REWARD RECOMMENDATION
    const currentPoints = loyaltyData.points;
    const nearbyRewards = availableRewards.filter(
      (reward) => reward.pointsRequired > currentPoints && reward.pointsRequired - currentPoints <= 200
    );

    if (nearbyRewards.length > 0) {
      nearbyRewards.sort((a, b) => a.pointsRequired - b.pointsRequired);
      const closestReward = nearbyRewards[0];
      const pointsNeeded = closestReward.pointsRequired - currentPoints;
      const priority = pointsNeeded <= 100 ? 'high' : 'medium';

      insights.push({
        insightType: 'reward_recommendation',
        title: `${closestReward.name} Within Reach`,
        description: `You're ${pointsNeeded} points away from ${closestReward.name} - make one more purchase to unlock it!`,
        actionItems: JSON.stringify(['View available rewards', 'Make a purchase', 'Check point balance']),
        confidenceScore: 0.9,
        priority,
      });
    }

    // 3. SAVINGS OPPORTUNITY
    const tierBenefits: { [key: string]: number } = {
      Bronze: 1,
      Silver: 1.5,
      Gold: 2,
      Platinum: 3,
    };

    const currentTier = loyaltyData.tier;
    const currentMultiplier = tierBenefits[currentTier] || 1;
    const nextTiers = Object.keys(tierBenefits).filter(
      (tier) => tierBenefits[tier] > currentMultiplier
    );

    if (nextTiers.length > 0 && categoryPercentages.length > 0) {
      const nextTier = nextTiers[0];
      const nextMultiplier = tierBenefits[nextTier];
      const topCategory = categoryPercentages[0];
      const annualSpending = topCategory.amount * 4; // Extrapolate
      const currentEarnings = annualSpending * currentMultiplier * 0.01;
      const potentialEarnings = annualSpending * nextMultiplier * 0.01;
      const savings = potentialEarnings - currentEarnings;

      if (savings > 50) {
        const priority = savings > 100 ? 'high' : 'medium';
        const confidenceScore = 0.75 + (userTransactions.length / 200) * 0.1;

        insights.push({
          insightType: 'savings_opportunity',
          title: `${nextTier} Tier Upgrade Opportunity`,
          description: `Upgrade to ${nextTier} tier to earn ${nextMultiplier}x points on your frequent ${topCategory.category} purchases - save $${savings.toFixed(0)}/year`,
          actionItems: JSON.stringify(['Compare tier benefits', 'Calculate savings', 'Upgrade tier']),
          confidenceScore: parseFloat(confidenceScore.toFixed(2)),
          priority,
        });
      }
    }

    // 4. TIER PROGRESS
    const tierThresholds: { [key: string]: number } = {
      Bronze: 0,
      Silver: 500,
      Gold: 2000,
      Platinum: 5000,
    };

    const currentLifetimePoints = loyaltyData.lifetimePoints;
    const currentTierThreshold = tierThresholds[currentTier] || 0;
    const tierOrder = ['Bronze', 'Silver', 'Gold', 'Platinum'];
    const currentTierIndex = tierOrder.indexOf(currentTier);

    if (currentTierIndex < tierOrder.length - 1) {
      const nextTier = tierOrder[currentTierIndex + 1];
      const nextThreshold = tierThresholds[nextTier];
      const pointsNeeded = nextThreshold - currentLifetimePoints;
      const progressPercentage = ((currentLifetimePoints - currentTierThreshold) / (nextThreshold - currentTierThreshold)) * 100;

      const priority = progressPercentage > 80 ? 'high' : progressPercentage > 60 ? 'medium' : 'low';

      insights.push({
        insightType: 'tier_progress',
        title: `${progressPercentage.toFixed(0)}% to ${nextTier} Status`,
        description: `You're ${progressPercentage.toFixed(0)}% of the way to ${nextTier} status - earn ${pointsNeeded} more points to unlock exclusive benefits!`,
        actionItems: JSON.stringify(['View tier benefits', 'Track progress', 'Earn bonus points']),
        confidenceScore: 1.0,
        priority,
      });
    }

    // 5. MERCHANT SUGGESTION
    if (categoryPercentages.length > 0 && categoryPercentages[0].percentage > 20) {
      const topCategory = categoryPercentages[0];

      insights.push({
        insightType: 'merchant_suggestion',
        title: `Explore ${topCategory.category} Partners`,
        description: `Based on your ${topCategory.category} purchases, you might enjoy our partner merchants with 3x points in this category`,
        actionItems: JSON.stringify(['Explore partners', 'Find nearby stores', 'View bonus offers']),
        confidenceScore: 0.7,
        priority: 'medium',
      });
    }

    // Ensure we have 3-5 insights
    const finalInsights = insights.slice(0, 5);

    if (finalInsights.length < 3) {
      // Add generic insights if needed
      if (!finalInsights.some((i) => i.insightType === 'merchant_suggestion')) {
        finalInsights.push({
          insightType: 'merchant_suggestion',
          title: 'Discover Partner Merchants',
          description: 'Explore our growing network of partner merchants to earn bonus points on everyday purchases',
          actionItems: JSON.stringify(['Explore partners', 'Find nearby stores', 'View bonus offers']),
          confidenceScore: 0.65,
          priority: 'low',
        });
      }
    }

    // Insert insights into database
    const createdAt = new Date().toISOString();
    const insightsToInsert = finalInsights.map((insight) => ({
      userId: parsedUserId,
      insightType: insight.insightType,
      title: insight.title,
      description: insight.description,
      actionItems: insight.actionItems,
      confidenceScore: insight.confidenceScore,
      priority: insight.priority,
      isRead: false,
      createdAt,
    }));

    const createdInsights = await db
      .insert(aiInsights)
      .values(insightsToInsert)
      .returning();

    return NextResponse.json(
      {
        insights: createdInsights,
        count: createdInsights.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}