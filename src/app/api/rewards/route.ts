import { NextRequest, NextResponse } from 'next/server';

const rewards = [
  { id: 'RW-001', name: '$5 Off Next Purchase', points: 500, category: 'discount', description: 'Get $5 off your next purchase of $25 or more', available: true },
  { id: 'RW-002', name: 'Free Coffee', points: 200, category: 'food', description: 'Redeem for one free coffee of any size', available: true },
  { id: 'RW-003', name: '$10 Off Next Purchase', points: 1000, category: 'discount', description: 'Get $10 off your next purchase of $50 or more', available: true },
  { id: 'RW-004', name: 'Free Dessert', points: 300, category: 'food', description: 'Get a free dessert with any meal purchase', available: true },
  { id: 'RW-005', name: '15% Off Entire Order', points: 1500, category: 'discount', description: 'Get 15% off your entire order (max $50 discount)', available: true },
  { id: 'RW-006', name: 'Free Delivery', points: 400, category: 'service', description: 'Free delivery on your next order', available: true },
  { id: 'RW-007', name: '$25 Gift Card', points: 2500, category: 'gift-card', description: '$25 gift card for use at any location', available: true },
  { id: 'RW-008', name: 'VIP Event Access', points: 3000, category: 'exclusive', description: 'Exclusive access to VIP shopping events', available: true },
];

export async function GET(request: NextRequest) {
  try {
    const category = request.nextUrl.searchParams.get('category');
    
    let filtered = rewards;
    
    if (category) {
      filtered = rewards.filter(r => r.category === category);
    }
    
    return NextResponse.json({
      rewards: filtered
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch rewards' },
      { status: 500 }
    );
  }
}
