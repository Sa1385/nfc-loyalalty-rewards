"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Wifi, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface NFCSimulatorProps {
  onSuccess?: (user: any) => void;
  onError?: (error: string) => void;
  mode?: 'demo' | 'checkout';
}

const demoNFCIds = [
  { id: 'NFC-001', label: 'Customer 1 - John Doe' },
  { id: 'NFC-002', label: 'Customer 2 - Sarah Chen' },
  { id: 'NFC-003', label: 'Customer 3 - Mike Johnson' },
];

export default function NFCSimulator({ onSuccess, onError, mode = 'demo' }: NFCSimulatorProps) {
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [userData, setUserData] = useState<any>(null);
  const [selectedNFC, setSelectedNFC] = useState(demoNFCIds[0].id);

  const simulateNFCTap = async () => {
    setStatus('scanning');
    setMessage('Reading NFC tag...');
    setUserData(null);

    try {
      // Simulate NFC reading delay
      await new Promise(resolve => setTimeout(resolve, 1200));

      const response = await fetch('/api/nfc/tap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nfcId: selectedNFC }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus('success');
        setMessage(`Welcome, ${data.user.name}!`);
        setUserData(data.user);
        
        if (onSuccess) {
          onSuccess(data.user);
        }

        // Reset after 3 seconds in demo mode
        if (mode === 'demo') {
          setTimeout(() => {
            setStatus('idle');
            setMessage('');
            setUserData(null);
          }, 3000);
        }
      } else {
        throw new Error(data.error || 'NFC read failed');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Failed to read NFC tag');
      
      if (onError) {
        onError(error instanceof Error ? error.message : 'Unknown error');
      }

      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    }
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2">
      <div className="flex flex-col items-center space-y-6">
        {/* NFC Animation Area */}
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Pulse rings */}
          <AnimatePresence>
            {status === 'scanning' && (
              <>
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute w-48 h-48 rounded-full border-4 border-blue-500"
                    initial={{ scale: 0.5, opacity: 0.8 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.3,
                      ease: "easeOut"
                    }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>

          {/* Center Icon */}
          <motion.div
            className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center ${
              status === 'scanning' 
                ? 'bg-blue-500' 
                : status === 'success' 
                ? 'bg-green-500' 
                : status === 'error' 
                ? 'bg-red-500' 
                : 'bg-gray-700'
            } shadow-2xl`}
            animate={{
              scale: status === 'scanning' ? [1, 1.05, 1] : 1,
            }}
            transition={{
              duration: 0.8,
              repeat: status === 'scanning' ? Infinity : 0,
            }}
          >
            <AnimatePresence mode="wait">
              {status === 'idle' && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Smartphone className="w-16 h-16 text-white" />
                </motion.div>
              )}
              {status === 'scanning' && (
                <motion.div
                  key="scanning"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Wifi className="w-16 h-16 text-white animate-pulse" />
                </motion.div>
              )}
              {status === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  <CheckCircle2 className="w-16 h-16 text-white" />
                </motion.div>
              )}
              {status === 'error' && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  <XCircle className="w-16 h-16 text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Status Message */}
        <AnimatePresence mode="wait">
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center"
            >
              <p className={`text-lg font-semibold ${
                status === 'success' ? 'text-green-600 dark:text-green-400' :
                status === 'error' ? 'text-red-600 dark:text-red-400' :
                'text-blue-600 dark:text-blue-400'
              }`}>
                {message}
              </p>
              {userData && (
                <p className="text-sm text-muted-foreground mt-2">
                  ID: {userData.id} • {userData.email}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        {status === 'idle' && (
          <div className="space-y-4 w-full">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Select NFC Card to Simulate:
              </label>
              <select
                value={selectedNFC}
                onChange={(e) => setSelectedNFC(e.target.value)}
                className="w-full px-3 py-2 rounded-md border bg-background"
              >
                {demoNFCIds.map((nfc) => (
                  <option key={nfc.id} value={nfc.id}>
                    {nfc.label}
                  </option>
                ))}
              </select>
            </div>

            <Button 
              onClick={simulateNFCTap} 
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              size="lg"
            >
              <Smartphone className="mr-2 h-5 w-5" />
              Tap to Pay / Scan
            </Button>
          </div>
        )}

        {status === 'scanning' && (
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm font-medium">Processing...</span>
          </div>
        )}
      </div>
    </Card>
  );
}
