import { db } from '@/db';
import { digitalWallets } from '@/db/schema';

async function main() {
    const now = new Date();
    
    const sampleWallets = [
        // User 1 (John Doe) - 3 wallets
        {
            userId: 1,
            walletType: 'apple_pay',
            walletToken: 'tok_a7b9c4d8e2f1g3h5i6j8k9l0m1n2o3p4q5r6s7t8',
            lastFourDigits: '4532',
            isPrimary: true,
            isActive: true,
            createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            walletType: 'google_pay',
            walletToken: 'tok_b8c1d9e3f2g4h6i7j9k0l1m2n3o4p5q6r7s8t9u0',
            lastFourDigits: '7891',
            isPrimary: false,
            isActive: true,
            createdAt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            walletType: 'samsung_pay',
            walletToken: 'tok_c9d2e0f4g5h7i8j0k1l2m3n4o5p6q7r8s9t0u1v2',
            lastFourDigits: '2345',
            isPrimary: false,
            isActive: true,
            createdAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        },
        // User 3 (Sarah Chen) - 2 wallets
        {
            userId: 3,
            walletType: 'google_pay',
            walletToken: 'tok_d0e3f5g6h8i9j1k2l3m4n5o6p7q8r9s0t1u2v3w4',
            lastFourDigits: '6789',
            isPrimary: true,
            isActive: true,
            createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 3,
            walletType: 'apple_pay',
            walletToken: 'tok_e1f4g7h9i0j2k3l4m5n6o7p8q9r0s1t2u3v4w5x6',
            lastFourDigits: '3456',
            isPrimary: false,
            isActive: true,
            createdAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        },
        // User 4 (Mike Johnson) - 2 wallets
        {
            userId: 4,
            walletType: 'apple_pay',
            walletToken: 'tok_f2g5h8i1j3k4l5m6n7o8p9q0r1s2t3u4v5w6x7y8',
            lastFourDigits: '9012',
            isPrimary: true,
            isActive: true,
            createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 4,
            walletType: 'google_pay',
            walletToken: 'tok_g3h6i9j2k5l6m7n8o9p0q1r2s3t4u5v6w7x8y9z0',
            lastFourDigits: '5678',
            isPrimary: false,
            isActive: true,
            createdAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(digitalWallets).values(sampleWallets);
    
    console.log('✅ Digital wallets seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});