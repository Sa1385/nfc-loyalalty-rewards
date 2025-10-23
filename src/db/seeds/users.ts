import { db } from '@/db';
import { users } from '@/db/schema';
import bcrypt from 'bcrypt';

async function main() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
    
    const fortyFiveDaysAgo = new Date();
    fortyFiveDaysAgo.setDate(fortyFiveDaysAgo.getDate() - 45);
    
    const twentyDaysAgo = new Date();
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    const hashedPassword = bcrypt.hashSync('demo123', 10);

    const sampleUsers = [
        {
            email: 'customer@demo.com',
            password: hashedPassword,
            role: 'customer',
            name: 'John Doe',
            nfcId: 'NFC-001',
            businessName: null,
            createdAt: thirtyDaysAgo.toISOString(),
        },
        {
            email: 'merchant@demo.com',
            password: hashedPassword,
            role: 'merchant',
            name: 'Store Manager',
            nfcId: null,
            businessName: 'Demo Store',
            createdAt: sixtyDaysAgo.toISOString(),
        },
        {
            email: 'sarah@demo.com',
            password: hashedPassword,
            role: 'customer',
            name: 'Sarah Chen',
            nfcId: 'NFC-002',
            businessName: null,
            createdAt: fortyFiveDaysAgo.toISOString(),
        },
        {
            email: 'mike@demo.com',
            password: hashedPassword,
            role: 'customer',
            name: 'Mike Johnson',
            nfcId: 'NFC-003',
            businessName: null,
            createdAt: twentyDaysAgo.toISOString(),
        }
    ];

    await db.insert(users).values(sampleUsers);
    
    console.log('✅ Users seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});