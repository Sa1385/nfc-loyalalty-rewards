import { db } from '@/db';
import { loyaltyPoints } from '@/db/schema';

async function main() {
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const sampleLoyaltyPoints = [
        {
            userId: 1,
            points: 500,
            tier: 'Silver',
            lifetimePoints: 650,
            updatedAt: twoDaysAgo.toISOString(),
        },
        {
            userId: 3,
            points: 1800,
            tier: 'Silver',
            lifetimePoints: 2100,
            updatedAt: oneDayAgo.toISOString(),
        },
        {
            userId: 4,
            points: 350,
            tier: 'Bronze',
            lifetimePoints: 350,
            updatedAt: threeDaysAgo.toISOString(),
        },
    ];

    await db.insert(loyaltyPoints).values(sampleLoyaltyPoints);
    
    console.log('✅ Loyalty points seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});