import { db } from '@/db';
import { transactions } from '@/db/schema';

async function main() {
    const now = new Date();
    
    const sampleTransactions = [
        {
            userId: 1,
            merchantId: 2,
            amount: 89.99,
            points: 90,
            type: 'purchase',
            status: 'completed',
            items: 'Coffee & Pastries',
            nfcId: 'NFC-001',
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            merchantId: 2,
            amount: 45.50,
            points: 46,
            type: 'purchase',
            status: 'completed',
            items: 'Lunch Special',
            nfcId: 'NFC-001',
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            merchantId: 2,
            amount: 0,
            points: -500,
            type: 'redemption',
            status: 'completed',
            items: '$5 Off Coupon',
            nfcId: 'NFC-001',
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 3,
            merchantId: 2,
            amount: 120.00,
            points: 120,
            type: 'purchase',
            status: 'completed',
            items: 'Grocery Items',
            nfcId: 'NFC-002',
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            merchantId: 2,
            amount: 67.30,
            points: 67,
            type: 'purchase',
            status: 'completed',
            items: 'Electronics',
            nfcId: 'NFC-001',
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 4,
            merchantId: 2,
            amount: 34.99,
            points: 35,
            type: 'purchase',
            status: 'completed',
            items: 'Books',
            nfcId: 'NFC-003',
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            merchantId: 2,
            amount: 156.80,
            points: 157,
            type: 'purchase',
            status: 'completed',
            items: 'Clothing',
            nfcId: 'NFC-001',
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 3,
            merchantId: 2,
            amount: 0,
            points: -200,
            type: 'redemption',
            status: 'completed',
            items: 'Free Coffee',
            nfcId: 'NFC-002',
            createdAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(transactions).values(sampleTransactions);
    
    console.log('✅ Transactions seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});