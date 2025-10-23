import { NextRequest, NextResponse } from 'next/server';

// Mock NFC ID to user mapping
const nfcUsers = new Map([
  ['NFC-001', { id: '1', name: 'John Doe', email: 'customer@demo.com' }],
  ['NFC-002', { id: '3', name: 'Sarah Chen', email: 'sarah@demo.com' }],
  ['NFC-003', { id: '4', name: 'Mike Johnson', email: 'mike@demo.com' }],
]);

export async function POST(request: NextRequest) {
  try {
    const { nfcId } = await request.json();
    
    // Simulate NFC read delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const user = nfcUsers.get(nfcId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'NFC tag not recognized' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'NFC read failed' },
      { status: 500 }
    );
  }
}
