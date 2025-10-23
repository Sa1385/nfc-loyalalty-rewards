"use client";

import { motion } from 'framer-motion';
import { 
  Smartphone, 
  Zap, 
  Shield, 
  TrendingUp, 
  Users, 
  Gift,
  ChevronRight,
  Store,
  Sparkles,
  BarChart3,
  CreditCard,
  Award,
  Wallet,
  Bell,
  Globe,
  QrCode,
  Coins,
  Brain
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import NFCSimulator from '@/components/NFCSimulator';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-blue-950/20 dark:to-purple-950/20">
      {/* Navigation */}
      <nav className="border-b bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <CreditCard className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">TapRewards</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/customer">
                <Button variant="ghost">Customer Portal</Button>
              </Link>
              <Link href="/merchant">
                <Button variant="outline">Merchant Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-600">Next-Gen Loyalty Platform</span>
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Contactless
              </span>
              <br />
              Loyalty Rewards
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Transform customer engagement with NFC-enabled tap-and-pay rewards. 
              Earn points instantly, redeem rewards seamlessly, and track everything in real-time.
            </p>

            <div className="flex flex-wrap gap-4 mb-8">
              <Link href="/merchant">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <Store className="mr-2 h-5 w-5" />
                  Merchant Dashboard
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/customer">
                <Button size="lg" variant="outline">
                  <Gift className="mr-2 h-5 w-5" />
                  Customer Portal
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>40% Faster Transactions</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Secure & Encrypted</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <NFCSimulator mode="demo" />
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Active Users', value: '2.5K+', icon: Users, color: 'from-blue-500 to-cyan-500' },
            { label: 'Transactions', value: '45K+', icon: CreditCard, color: 'from-purple-500 to-pink-500' },
            { label: 'Points Issued', value: '1.2M+', icon: Award, color: 'from-orange-500 to-red-500' },
            { label: 'Merchants', value: '150+', icon: Store, color: 'from-green-500 to-emerald-500' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="text-center border-2">
                <CardContent className="pt-6">
                  <div className={`inline-flex p-3 rounded-full bg-gradient-to-br ${stat.color} mb-3`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-3xl font-bold mb-1">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-4">Why Choose TapRewards?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Built with cutting-edge technology to deliver the best loyalty experience
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Smartphone,
              title: 'NFC Simulation',
              description: 'Virtual NFC tag detection for quick and secure customer identification during checkout.',
              color: 'from-blue-500 to-cyan-500',
            },
            {
              icon: Zap,
              title: 'Real-Time Rewards',
              description: 'Automated calculation and allocation of loyalty points based on user transactions instantly.',
              color: 'from-purple-500 to-pink-500',
            },
            {
              icon: BarChart3,
              title: 'Analytics Dashboard',
              description: 'Interactive dashboard for monitoring purchase history, point balances, and reward trends.',
              color: 'from-orange-500 to-red-500',
            },
            {
              icon: Wallet,
              title: 'Digital Wallet Integration',
              description: 'Connect Apple Pay, Google Pay, and Samsung Pay for seamless contactless payment management.',
              color: 'from-emerald-500 to-teal-500',
            },
            {
              icon: Brain,
              title: 'AI-Powered Insights',
              description: 'Machine learning recommendations for personalized rewards and spending pattern analysis.',
              color: 'from-pink-500 to-rose-500',
            },
            {
              icon: Shield,
              title: 'Secure Authentication',
              description: 'JWT-based authentication and role-based access control for customers and merchants.',
              color: 'from-indigo-500 to-blue-500',
            },
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Future Integrations Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 mb-6">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                Coming Soon
              </span>
            </div>
            <h2 className="text-4xl font-bold mb-4">Future Integrations</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Expanding capabilities to create the ultimate loyalty ecosystem
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Bell,
              title: 'Push Notifications',
              description: 'Real-time alerts for points earned, rewards available, and exclusive offers near you.',
              color: 'from-violet-500 to-purple-500',
              status: 'Q2 2025'
            },
            {
              icon: QrCode,
              title: 'QR Code Fallback',
              description: 'Alternative authentication method for devices without NFC support.',
              color: 'from-cyan-500 to-blue-500',
              status: 'Q3 2025'
            },
            {
              icon: Globe,
              title: 'Multi-Language Support',
              description: 'Localization for global markets with support for 15+ languages and currencies.',
              color: 'from-orange-500 to-amber-500',
              status: 'Q3 2025'
            },
            {
              icon: Coins,
              title: 'Cryptocurrency Rewards',
              description: 'Convert loyalty points to crypto tokens and participate in blockchain-based rewards.',
              color: 'from-yellow-500 to-orange-500',
              status: 'Q4 2025'
            },
          ].map((integration, index) => (
            <motion.div
              key={integration.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20 relative overflow-hidden group">
                <div className="absolute top-4 right-4 z-10">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    {integration.status}
                  </span>
                </div>
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${integration.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <integration.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>{integration.title}</CardTitle>
                  <CardDescription className="text-base">
                    {integration.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground mb-4">
            Have a feature request or integration idea?
          </p>
          <Button variant="outline" size="lg" className="group">
            Share Your Ideas
            <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </section>

      {/* Role Selection CTA */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card className="h-full border-2 hover:border-purple-500/50 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5" />
              <CardHeader className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mb-4">
                  <Gift className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Customer Portal</CardTitle>
                <CardDescription className="text-base">
                  Track your points, view transaction history, and redeem exclusive rewards
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <ul className="space-y-3 mb-6">
                  {[
                    'View real-time points balance',
                    'Browse available rewards',
                    'Track purchase history',
                    'Monitor spending insights',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/customer" className="block">
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" size="lg">
                    Access Customer Portal
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card className="h-full border-2 hover:border-blue-500/50 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5" />
              <CardHeader className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center mb-4">
                  <Store className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Merchant Dashboard</CardTitle>
                <CardDescription className="text-base">
                  Manage transactions, analyze customer data, and process new sales
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <ul className="space-y-3 mb-6">
                  {[
                    'Real-time analytics & insights',
                    'Transaction management',
                    'Customer behavior tracking',
                    'Process NFC payments',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/merchant" className="block">
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700" size="lg">
                    Access Merchant Dashboard
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <CreditCard className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold">TapRewards</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2025 TapRewards. NFC-Enabled Customer Loyalty System Demo
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>Built with Next.js</span>
              <span>•</span>
              <span>Powered by NFC Technology</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}