"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, CreditCard, Gift, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import NFCSimulator from './NFCSimulator';

interface CheckoutFlowProps {
  onComplete?: () => void;
}

export default function CheckoutFlow({ onComplete }: CheckoutFlowProps) {
  const [step, setStep] = useState<'cart' | 'nfc' | 'processing' | 'complete'>('cart');
  const [cartTotal, setCartTotal] = useState('89.99');
  const [items, setItems] = useState('Coffee & Pastries');
  const [customerData, setCustomerData] = useState<any>(null);
  const [transactionData, setTransactionData] = useState<any>(null);

  const handleNFCSuccess = async (user: any) => {
    setCustomerData(user);
    setStep('processing');

    try {
      // Create transaction
      const txResponse = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          merchantId: '2',
          amount: parseFloat(cartTotal),
          items,
          nfcId: 'NFC-001'
        }),
      });

      const txData = await txResponse.json();

      // Add loyalty points
      const pointsResponse = await fetch('/api/loyalty/points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          pointsToAdd: Math.floor(parseFloat(cartTotal)),
          transactionId: txData.transaction.id
        }),
      });

      const pointsData = await pointsResponse.json();

      setTransactionData({
        transaction: txData.transaction,
        points: pointsData
      });

      setTimeout(() => {
        setStep('complete');
      }, 1500);
    } catch (error) {
      console.error('Transaction failed:', error);
    }
  };

  const resetFlow = () => {
    setStep('cart');
    setCustomerData(null);
    setTransactionData(null);
    if (onComplete) onComplete();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {step === 'cart' && (
          <motion.div
            key="cart"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Checkout
                </CardTitle>
                <CardDescription>
                  Enter purchase details and proceed to payment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="items">Items</Label>
                  <Input
                    id="items"
                    value={items}
                    onChange={(e) => setItems(e.target.value)}
                    placeholder="e.g., Coffee & Pastries"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total">Total Amount ($)</Label>
                  <Input
                    id="total"
                    type="number"
                    step="0.01"
                    value={cartTotal}
                    onChange={(e) => setCartTotal(e.target.value)}
                  />
                </div>
                <div className="pt-4">
                  <div className="flex justify-between items-center text-lg font-bold mb-4">
                    <span>Total:</span>
                    <span>${cartTotal}</span>
                  </div>
                  <Button 
                    onClick={() => setStep('nfc')} 
                    className="w-full" 
                    size="lg"
                  >
                    <CreditCard className="mr-2 h-5 w-5" />
                    Proceed to Payment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 'nfc' && (
          <motion.div
            key="nfc"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Tap Your Card or Phone</CardTitle>
                <CardDescription>
                  Hold your NFC-enabled device near the reader
                </CardDescription>
              </CardHeader>
              <CardContent>
                <NFCSimulator 
                  mode="checkout" 
                  onSuccess={handleNFCSuccess}
                />
                <Button 
                  variant="outline" 
                  onClick={() => setStep('cart')} 
                  className="w-full mt-4"
                >
                  Cancel
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Card className="text-center p-8">
              <div className="flex flex-col items-center space-y-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <CreditCard className="h-16 w-16 text-blue-500" />
                </motion.div>
                <h3 className="text-xl font-semibold">Processing Payment...</h3>
                <p className="text-muted-foreground">
                  Please wait while we complete your transaction
                </p>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 'complete' && transactionData && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Card className="border-green-500 border-2">
              <CardHeader className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="flex justify-center mb-4"
                >
                  <div className="bg-green-500 rounded-full p-4">
                    <CheckCircle className="h-16 w-16 text-white" />
                  </div>
                </motion.div>
                <CardTitle className="text-2xl text-green-600 dark:text-green-400">
                  Payment Successful!
                </CardTitle>
                <CardDescription>
                  Thank you for your purchase, {customerData?.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID:</span>
                    <span className="font-mono font-semibold">{transactionData.transaction.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-semibold">${transactionData.transaction.amount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Items:</span>
                    <span className="font-semibold">{transactionData.transaction.items}</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-4 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="h-5 w-5" />
                    <span className="font-semibold">Loyalty Rewards</span>
                  </div>
                  <p className="text-2xl font-bold">
                    +{transactionData.points.added} Points Earned!
                  </p>
                  <p className="text-sm opacity-90 mt-1">
                    Total Points: {transactionData.points.points} • {transactionData.points.tier} Member
                  </p>
                </div>

                <Button onClick={resetFlow} className="w-full" size="lg">
                  Start New Transaction
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
