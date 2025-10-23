"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Gift, 
  Award, 
  TrendingUp, 
  ShoppingBag,
  CreditCard,
  Sparkles,
  Trophy,
  Star,
  ArrowRight,
  History,
  DollarSign,
  Activity,
  Calendar,
  BarChart3,
  Target,
  Zap,
  ArrowUp,
  ArrowDown,
  Wallet,
  Plus,
  Trash2,
  Check,
  Brain,
  Lightbulb,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Link from 'next/link';

interface LoyaltyData {
  userId: string;
  points: number;
  tier: string;
  lifetimePoints: number;
}

interface Transaction {
  id: string;
  userId: string;
  merchantId: string;
  amount: number;
  points: number;
  type: string;
  status: string;
  date: string;
  items: string;
  nfcId: string;
}

interface Reward {
  id: string;
  name: string;
  points: number;
  category: string;
  description: string;
  available: boolean;
}

interface CustomerAnalytics {
  spendingByMonth: Array<{ month: string; amount: number }>;
  pointsHistory: Array<{ month: string; earned: number; redeemed: number }>;
  categoryBreakdown: Array<{ category: string; percentage: number; amount: number }>;
}

interface DashboardStats {
  totalSpent: number;
  totalTransactions: number;
  avgTransaction: number;
  pointsEarnedThisMonth: number;
  pointsRedeemedThisMonth: number;
  savingsFromRewards: number;
  monthlyTrend: number;
  favoriteCategory: string;
}

interface DigitalWallet {
  id: number;
  userId: number;
  walletType: string;
  walletToken: string;
  lastFourDigits: string;
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
}

interface AIInsight {
  id: number;
  userId: number;
  insightType: string;
  title: string;
  description: string;
  actionItems: string;
  confidenceScore: number;
  priority: string;
  isRead: boolean;
  createdAt: string;
}

export default function CustomerPortal() {
  const [loyaltyData, setLoyaltyData] = useState<LoyaltyData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [wallets, setWallets] = useState<DigitalWallet[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [newWallet, setNewWallet] = useState({ walletType: '', lastFourDigits: '' });

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const fetchCustomerData = async () => {
    try {
      const [loyaltyRes, transactionsRes, rewardsRes, analyticsRes, walletsRes, insightsRes] = await Promise.all([
        fetch('/api/loyalty/points', { headers: { 'x-user-id': '1' } }),
        fetch('/api/transactions?userId=1&limit=10'),
        fetch('/api/rewards'),
        fetch('/api/analytics?type=customer&userId=1'),
        fetch('/api/wallets?userId=1'),
        fetch('/api/insights?userId=1&limit=10')
      ]);

      const loyaltyData = await loyaltyRes.json();
      const transactionsData = await transactionsRes.json();
      const rewardsData = await rewardsRes.json();
      const analyticsData = await analyticsRes.json();
      const walletsData = await walletsRes.json();
      const insightsData = await insightsRes.json();

      setLoyaltyData(loyaltyData);
      setTransactions(transactionsData.transactions);
      setRewards(rewardsData.rewards);
      setAnalytics(analyticsData);
      setWallets(walletsData.wallets || []);
      setInsights(insightsData.data || []);
      
      calculateDashboardStats(transactionsData.transactions, analyticsData);
    } catch (error) {
      console.error('Failed to fetch customer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDashboardStats = (txs: Transaction[], analyticsData: CustomerAnalytics) => {
    const purchases = txs.filter(t => t.type === 'purchase');
    const totalSpent = purchases.reduce((sum, t) => sum + t.amount, 0);
    const totalTransactions = purchases.length;
    const avgTransaction = totalSpent / totalTransactions || 0;
    
    // Current month calculations
    const currentMonth = new Date().getMonth();
    const currentMonthTxs = purchases.filter(t => new Date(t.date).getMonth() === currentMonth);
    const pointsEarnedThisMonth = currentMonthTxs.reduce((sum, t) => sum + t.points, 0);
    
    const redemptions = txs.filter(t => t.type === 'redemption');
    const currentMonthRedemptions = redemptions.filter(t => new Date(t.date).getMonth() === currentMonth);
    const pointsRedeemedThisMonth = Math.abs(currentMonthRedemptions.reduce((sum, t) => sum + t.points, 0));
    
    // Calculate savings (assuming 100 points = $1)
    const savingsFromRewards = (pointsRedeemedThisMonth / 100);
    
    // Monthly trend (compare last 2 months)
    const lastMonthSpending = analyticsData.spendingByMonth[analyticsData.spendingByMonth.length - 2]?.amount || 0;
    const currentMonthSpending = analyticsData.spendingByMonth[analyticsData.spendingByMonth.length - 1]?.amount || 0;
    const monthlyTrend = lastMonthSpending > 0 
      ? ((currentMonthSpending - lastMonthSpending) / lastMonthSpending) * 100 
      : 0;
    
    const favoriteCategory = analyticsData.categoryBreakdown.length > 0
      ? analyticsData.categoryBreakdown.reduce((max, cat) => cat.amount > max.amount ? cat : max).category
      : 'N/A';

    setDashboardStats({
      totalSpent,
      totalTransactions,
      avgTransaction,
      pointsEarnedThisMonth,
      pointsRedeemedThisMonth,
      savingsFromRewards,
      monthlyTrend,
      favoriteCategory
    });
  };

  const handleRedeem = async (reward: Reward) => {
    if (!loyaltyData || loyaltyData.points < reward.points) {
      alert('Insufficient points!');
      return;
    }

    try {
      const response = await fetch('/api/loyalty/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: '1',
          pointsToRedeem: reward.points,
          rewardId: reward.id,
          rewardName: reward.name
        })
      });

      if (response.ok) {
        alert(`Successfully redeemed: ${reward.name}!`);
        fetchCustomerData();
      } else {
        alert('Redemption failed. Please try again.');
      }
    } catch (error) {
      console.error('Redemption error:', error);
      alert('Redemption failed. Please try again.');
    }
  };

  const getTierProgress = () => {
    if (!loyaltyData) return 0;
    const { lifetimePoints } = loyaltyData;
    
    if (lifetimePoints >= 5000) return 100;
    if (lifetimePoints >= 2000) return ((lifetimePoints - 2000) / 3000) * 100;
    if (lifetimePoints >= 500) return ((lifetimePoints - 500) / 1500) * 100;
    return (lifetimePoints / 500) * 100;
  };

  const getNextTier = () => {
    if (!loyaltyData) return { name: 'Silver', pointsNeeded: 500 };
    const { lifetimePoints, tier } = loyaltyData;
    
    if (tier === 'Platinum') return { name: 'Platinum', pointsNeeded: 0 };
    if (tier === 'Gold') return { name: 'Platinum', pointsNeeded: 5000 - lifetimePoints };
    if (tier === 'Silver') return { name: 'Gold', pointsNeeded: 2000 - lifetimePoints };
    return { name: 'Silver', pointsNeeded: 500 - lifetimePoints };
  };

  const handleAddWallet = async () => {
    if (!newWallet.walletType || !newWallet.lastFourDigits || newWallet.lastFourDigits.length !== 4) {
      alert('Please fill in all fields correctly');
      return;
    }

    try {
      const response = await fetch('/api/wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 1,
          walletType: newWallet.walletType,
          walletToken: `tok_${Math.random().toString(36).substring(2, 15)}`,
          lastFourDigits: newWallet.lastFourDigits,
          isPrimary: wallets.length === 0
        })
      });

      if (response.ok) {
        setAddWalletOpen(false);
        setNewWallet({ walletType: '', lastFourDigits: '' });
        fetchCustomerData();
      }
    } catch (error) {
      console.error('Failed to add wallet:', error);
    }
  };

  const handleDeleteWallet = async (walletId: number) => {
    try {
      const response = await fetch(`/api/wallets?id=${walletId}`, { method: 'DELETE' });
      if (response.ok) {
        fetchCustomerData();
      }
    } catch (error) {
      console.error('Failed to delete wallet:', error);
    }
  };

  const handleSetPrimaryWallet = async (walletId: number) => {
    try {
      const response = await fetch(`/api/wallets/${walletId}/primary`, { method: 'PUT' });
      if (response.ok) {
        fetchCustomerData();
      }
    } catch (error) {
      console.error('Failed to set primary wallet:', error);
    }
  };

  const handleMarkInsightRead = async (insightId: number) => {
    try {
      const response = await fetch(`/api/insights/${insightId}/read`, { method: 'PUT' });
      if (response.ok) {
        fetchCustomerData();
      }
    } catch (error) {
      console.error('Failed to mark insight as read:', error);
    }
  };

  const handleGenerateInsights = async () => {
    try {
      const response = await fetch('/api/insights/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 1 })
      });
      if (response.ok) {
        fetchCustomerData();
      }
    } catch (error) {
      console.error('Failed to generate insights:', error);
    }
  };

  const getWalletIcon = (type: string) => {
    switch (type) {
      case 'apple_pay': return '🍎';
      case 'google_pay': return '📱';
      case 'samsung_pay': return '📲';
      default: return '💳';
    }
  };

  const getWalletName = (type: string) => {
    switch (type) {
      case 'apple_pay': return 'Apple Pay';
      case 'google_pay': return 'Google Pay';
      case 'samsung_pay': return 'Samsung Pay';
      default: return type;
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'spending_pattern': return <BarChart3 className="h-5 w-5" />;
      case 'reward_recommendation': return <Gift className="h-5 w-5" />;
      case 'savings_opportunity': return <DollarSign className="h-5 w-5" />;
      case 'tier_progress': return <Trophy className="h-5 w-5" />;
      case 'merchant_suggestion': return <ShoppingBag className="h-5 w-5" />;
      default: return <Lightbulb className="h-5 w-5" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'from-red-500 to-orange-500';
      case 'medium': return 'from-yellow-500 to-amber-500';
      case 'low': return 'from-blue-500 to-cyan-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const nextTier = getNextTier();
  const unreadInsights = insights.filter(i => !i.isRead);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-purple-950/20 dark:via-pink-950/20 dark:to-blue-950/20">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-2 rounded-lg">
                <Gift className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">My Rewards</h1>
                <p className="text-sm text-muted-foreground">John Doe</p>
              </div>
            </div>
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Points Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="relative overflow-hidden border-2 border-purple-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 opacity-90" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20" />
            
            <CardContent className="relative pt-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-white/80 text-sm mb-2">Available Points</p>
                  <p className="text-5xl font-bold text-white flex items-end gap-2">
                    {loyaltyData?.points.toLocaleString()}
                    <Sparkles className="h-8 w-8 text-yellow-300 mb-2" />
                  </p>
                </div>
                <Badge className={`
                  ${loyaltyData?.tier === 'Platinum' ? 'bg-slate-200 text-slate-900' : ''}
                  ${loyaltyData?.tier === 'Gold' ? 'bg-yellow-400 text-yellow-900' : ''}
                  ${loyaltyData?.tier === 'Silver' ? 'bg-slate-300 text-slate-700' : ''}
                  ${loyaltyData?.tier === 'Bronze' ? 'bg-orange-600 text-white' : ''}
                `}>
                  <Trophy className="h-3 w-3 mr-1" />
                  {loyaltyData?.tier} Member
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm text-white/90">
                  <span>Progress to {nextTier.name}</span>
                  <span>{nextTier.pointsNeeded > 0 ? `${nextTier.pointsNeeded} pts to go` : 'Max tier!'}</span>
                </div>
                <Progress value={getTierProgress()} className="h-2 bg-white/20" />
              </div>

              <div className="mt-6 flex items-center gap-4 text-white/80 text-sm">
                <div>
                  <p className="text-white/60">Lifetime Points</p>
                  <p className="font-semibold text-white">{loyaltyData?.lifetimePoints.toLocaleString()}</p>
                </div>
                <div className="h-8 w-px bg-white/20" />
                <div>
                  <p className="text-white/60">Member Since</p>
                  <p className="font-semibold text-white">Jan 2024</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full max-w-3xl grid-cols-6">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="insights" className="relative">
              Insights
              {unreadInsights.length > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-red-500">
                  {unreadInsights.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="wallets">Wallets</TabsTrigger>
            <TabsTrigger value="rewards">Rewards</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${dashboardStats?.totalSpent.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Across {dashboardStats?.totalTransactions} transactions
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Transaction</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${dashboardStats?.avgTransaction.toFixed(2)}</div>
                    <div className="flex items-center text-xs mt-1">
                      {dashboardStats && dashboardStats.monthlyTrend > 0 ? (
                        <>
                          <ArrowUp className="h-3 w-3 text-green-500 mr-1" />
                          <span className="text-green-500">+{dashboardStats.monthlyTrend.toFixed(1)}%</span>
                        </>
                      ) : (
                        <>
                          <ArrowDown className="h-3 w-3 text-red-500 mr-1" />
                          <span className="text-red-500">{dashboardStats?.monthlyTrend.toFixed(1)}%</span>
                        </>
                      )}
                      <span className="text-muted-foreground ml-1">vs last month</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Points This Month</CardTitle>
                    <Zap className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-500">+{dashboardStats?.pointsEarnedThisMonth}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {dashboardStats?.pointsRedeemedThisMonth > 0 && (
                        <span className="text-purple-500">-{dashboardStats.pointsRedeemedThisMonth} redeemed</span>
                      )}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rewards Savings</CardTitle>
                    <Gift className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-500">${dashboardStats?.savingsFromRewards.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Saved this month
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Quick Insights */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Quick Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                      <Star className="h-4 w-4 text-purple-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Favorite Category</p>
                      <p className="text-sm text-muted-foreground">{dashboardStats?.favoriteCategory}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Spending Trend</p>
                      <p className="text-sm text-muted-foreground">
                        {dashboardStats && dashboardStats.monthlyTrend > 0 
                          ? `Up ${dashboardStats.monthlyTrend.toFixed(1)}% from last month`
                          : `Down ${Math.abs(dashboardStats?.monthlyTrend || 0).toFixed(1)}% from last month`
                        }
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                      <Trophy className="h-4 w-4 text-yellow-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Next Tier</p>
                      <p className="text-sm text-muted-foreground">
                        {nextTier.pointsNeeded > 0 
                          ? `${nextTier.pointsNeeded} points to ${nextTier.name}`
                          : 'You\'re at the highest tier!'
                        }
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Monthly Activity
                  </CardTitle>
                  <CardDescription>Your activity this month</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Transactions</span>
                      <span className="text-sm font-bold">{dashboardStats?.totalTransactions}</span>
                    </div>
                    <Progress value={(dashboardStats?.totalTransactions || 0) * 10} className="h-2" />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Points Earned</span>
                      <span className="text-sm font-bold text-green-500">+{dashboardStats?.pointsEarnedThisMonth}</span>
                    </div>
                    <Progress value={(dashboardStats?.pointsEarnedThisMonth || 0) / 10} className="h-2" />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Points Redeemed</span>
                      <span className="text-sm font-bold text-purple-500">{dashboardStats?.pointsRedeemedThisMonth || 0}</span>
                    </div>
                    <Progress value={(dashboardStats?.pointsRedeemedThisMonth || 0) / 5} className="h-2" />
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Net Points</span>
                      <span className="text-lg font-bold text-primary">
                        +{(dashboardStats?.pointsEarnedThisMonth || 0) - (dashboardStats?.pointsRedeemedThisMonth || 0)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Your latest transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((tx) => (
                    <motion.div
                      key={tx.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          tx.type === 'purchase' 
                            ? 'bg-green-500/10 text-green-500' 
                            : 'bg-purple-500/10 text-purple-500'
                        }`}>
                          {tx.type === 'purchase' ? (
                            <ShoppingBag className="h-5 w-5" />
                          ) : (
                            <Gift className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{tx.items}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(tx.date).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {tx.type === 'purchase' && (
                          <p className="font-semibold text-sm">${tx.amount.toFixed(2)}</p>
                        )}
                        <p className={`text-xs font-semibold ${
                          tx.points > 0 ? 'text-green-500' : 'text-purple-500'
                        }`}>
                          {tx.points > 0 ? '+' : ''}{tx.points} pts
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Brain className="h-6 w-6" />
                  AI-Powered Insights
                </h2>
                <p className="text-muted-foreground">Personalized recommendations based on your spending</p>
              </div>
              <Button onClick={handleGenerateInsights} className="gap-2">
                <Sparkles className="h-4 w-4" />
                Generate New Insights
              </Button>
            </div>

            <div className="grid gap-4">
              {insights.map((insight, index) => (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`relative overflow-hidden ${insight.isRead ? 'opacity-60' : ''}`}>
                    <div className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${getPriorityColor(insight.priority)}`} />
                    
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getPriorityColor(insight.priority)} flex items-center justify-center text-white`}>
                            {getInsightIcon(insight.insightType)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <CardTitle className="text-lg">{insight.title}</CardTitle>
                              {!insight.isRead && (
                                <Badge variant="secondary" className="text-xs">New</Badge>
                              )}
                            </div>
                            <CardDescription>{insight.description}</CardDescription>
                            
                            <div className="flex items-center gap-3 mt-3">
                              <Badge variant="outline" className="capitalize">{insight.insightType.replace('_', ' ')}</Badge>
                              <Badge variant="outline" className="capitalize">{insight.priority} Priority</Badge>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <CheckCircle2 className="h-3 w-3" />
                                {(insight.confidenceScore * 100).toFixed(0)}% confidence
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {!insight.isRead && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleMarkInsightRead(insight.id)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-sm font-semibold">Suggested Actions:</p>
                        <div className="grid gap-2">
                          {JSON.parse(insight.actionItems).map((action: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                              <span>{action}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {insights.length === 0 && (
                <Card className="p-12 text-center">
                  <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No insights yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Generate AI-powered insights based on your spending patterns
                  </p>
                  <Button onClick={handleGenerateInsights} className="gap-2">
                    <Sparkles className="h-4 w-4" />
                    Generate Insights
                  </Button>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Digital Wallets Tab */}
          <TabsContent value="wallets" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Wallet className="h-6 w-6" />
                  Payment Methods
                </h2>
                <p className="text-muted-foreground">Manage your digital wallets</p>
              </div>
              
              <Dialog open={addWalletOpen} onOpenChange={setAddWalletOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Wallet
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Payment Method</DialogTitle>
                    <DialogDescription>Connect a new digital wallet to your account</DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Wallet Type</Label>
                      <Select value={newWallet.walletType} onValueChange={(value) => setNewWallet({...newWallet, walletType: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select wallet type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="apple_pay">🍎 Apple Pay</SelectItem>
                          <SelectItem value="google_pay">📱 Google Pay</SelectItem>
                          <SelectItem value="samsung_pay">📲 Samsung Pay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Last 4 Digits</Label>
                      <Input
                        placeholder="1234"
                        maxLength={4}
                        value={newWallet.lastFourDigits}
                        onChange={(e) => setNewWallet({...newWallet, lastFourDigits: e.target.value.replace(/\D/g, '')})}
                      />
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setAddWalletOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddWallet}>Add Wallet</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {wallets.map((wallet, index) => (
                <motion.div
                  key={wallet.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`relative ${wallet.isPrimary ? 'border-2 border-primary' : ''}`}>
                    {wallet.isPrimary && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-gradient-to-r from-blue-500 to-purple-500">Primary</Badge>
                      </div>
                    )}
                    
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="text-4xl">{getWalletIcon(wallet.walletType)}</div>
                          <div>
                            <p className="font-semibold">{getWalletName(wallet.walletType)}</p>
                            <p className="text-sm text-muted-foreground">•••• {wallet.lastFourDigits}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {!wallet.isPrimary && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSetPrimaryWallet(wallet.id)}
                            className="flex-1"
                          >
                            Set as Primary
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteWallet(wallet.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {wallets.length === 0 && (
                <Card className="col-span-2 p-12 text-center">
                  <Wallet className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No payment methods</h3>
                  <p className="text-muted-foreground mb-4">
                    Add your first digital wallet to get started
                  </p>
                  <Button onClick={() => setAddWalletOpen(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Wallet
                  </Button>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Rewards Tab */}
          <TabsContent value="rewards">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rewards.map((reward, index) => {
                const canRedeem = loyaltyData && loyaltyData.points >= reward.points;
                return (
                  <motion.div
                    key={reward.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className={`relative overflow-hidden ${!canRedeem ? 'opacity-60' : ''}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Gift className="h-6 w-6 text-white" />
                          </div>
                          <Badge variant="outline" className="font-bold">
                            {reward.points} pts
                          </Badge>
                        </div>
                        <CardTitle className="mt-4">{reward.name}</CardTitle>
                        <CardDescription>{reward.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button 
                          onClick={() => handleRedeem(reward)}
                          disabled={!canRedeem}
                          className="w-full"
                          variant={canRedeem ? "default" : "secondary"}
                        >
                          {canRedeem ? 'Redeem Now' : 'Need More Points'}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                      {!canRedeem && (
                        <div className="absolute inset-0 bg-background/40 backdrop-blur-[1px] pointer-events-none" />
                      )}
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Transaction History
                </CardTitle>
                <CardDescription>Your recent purchases and redemptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transactions.map((tx) => (
                    <motion.div
                      key={tx.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-4 rounded-lg border bg-card"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          tx.type === 'purchase' 
                            ? 'bg-green-500/10 text-green-500' 
                            : 'bg-purple-500/10 text-purple-500'
                        }`}>
                          {tx.type === 'purchase' ? (
                            <ShoppingBag className="h-6 w-6" />
                          ) : (
                            <Gift className="h-6 w-6" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold">{tx.items}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(tx.date).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {tx.type === 'purchase' && (
                          <p className="font-semibold">${tx.amount.toFixed(2)}</p>
                        )}
                        <p className={`text-sm font-semibold ${
                          tx.points > 0 ? 'text-green-500' : 'text-purple-500'
                        }`}>
                          {tx.points > 0 ? '+' : ''}{tx.points} pts
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Spending Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Spending Trends
                  </CardTitle>
                  <CardDescription>Your monthly spending over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics?.spendingByMonth.map((month, index) => (
                      <div key={month.month} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{month.month}</span>
                          <span className="font-semibold">${month.amount.toFixed(2)}</span>
                        </div>
                        <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className="absolute left-0 top-0 h-full bg-gradient-to-r from-purple-500 to-pink-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${(month.amount / 800) * 100}%` }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Points Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Points Activity
                  </CardTitle>
                  <CardDescription>Points earned vs redeemed</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics?.pointsHistory.map((month, index) => (
                      <div key={month.month} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{month.month}</span>
                          <div className="flex gap-3">
                            <span className="text-green-500 font-semibold">+{month.earned}</span>
                            {month.redeemed > 0 && (
                              <span className="text-purple-500 font-semibold">-{month.redeemed}</span>
                            )}
                          </div>
                        </div>
                        <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className="absolute left-0 top-0 h-full bg-gradient-to-r from-green-500 to-emerald-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${(month.earned / 800) * 100}%` }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
                <CardDescription>Where you spend the most</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {analytics?.categoryBreakdown.map((category, index) => (
                    <div key={category.category} className="p-4 rounded-lg border bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">{category.category}</span>
                        <Badge variant="secondary">{category.percentage}%</Badge>
                      </div>
                      <p className="text-2xl font-bold mb-2">${category.amount.toFixed(2)}</p>
                      <Progress value={category.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}