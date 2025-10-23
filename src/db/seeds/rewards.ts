import { db } from '@/db';
import { rewards } from '@/db/schema';

async function main() {
    const now = new Date();
    const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

    const sampleRewards = [
        {
            name: '$5 Off Next Purchase',
            pointsRequired: 500,
            category: 'discount',
            description: 'Get $5 off your next purchase of $25 or more',
            available: true,
            createdAt: daysAgo(90),
        },
        {
            name: 'Free Coffee',
            pointsRequired: 200,
            category: 'food',
            description: 'Redeem for one free coffee of any size',
            available: true,
            createdAt: daysAgo(85),
        },
        {
            name: '$10 Off Next Purchase',
            pointsRequired: 1000,
            category: 'discount',
            description: 'Get $10 off your next purchase of $50 or more',
            available: true,
            createdAt: daysAgo(80),
        },
        {
            name: 'Free Dessert',
            pointsRequired: 300,
            category: 'food',
            description: 'Get a free dessert with any meal purchase',
            available: true,
            createdAt: daysAgo(75),
        },
        {
            name: '15% Off Entire Order',
            pointsRequired: 1500,
            category: 'discount',
            description: 'Get 15% off your entire order (max $50 discount)',
            available: true,
            createdAt: daysAgo(70),
        },
        {
            name: 'Free Delivery',
            pointsRequired: 400,
            category: 'service',
            description: 'Free delivery on your next order',
            available: true,
            createdAt: daysAgo(65),
        },
        {
            name: '$25 Gift Card',
            pointsRequired: 2500,
            category: 'gift-card',
            description: '$25 gift card for use at any location',
            available: true,
            createdAt: daysAgo(60),
        },
        {
            name: 'VIP Event Access',
            pointsRequired: 3000,
            category: 'exclusive',
            description: 'Exclusive access to VIP shopping events',
            available: true,
            createdAt: daysAgo(55),
        },
    ];

    await db.insert(rewards).values(sampleRewards);
    
    console.log('✅ Rewards seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});