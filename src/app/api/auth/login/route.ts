import { NextRequest, NextResponse } from 'next/server';

// Mock user database
const users = [
  { id: '1', email: 'customer@demo.com', password: 'demo123', role: 'customer', name: 'John Doe', nfcId: 'NFC-001' },
  { id: '2', email: 'merchant@demo.com', password: 'demo123', role: 'merchant', name: 'Store Manager', businessName: 'Demo Store' },
  { id: '3', email: 'sarah@demo.com', password: 'demo123', role: 'customer', name: 'Sarah Chen', nfcId: 'NFC-002' },
  { id: '4', email: 'mike@demo.com', password: 'demo123', role: 'customer', name: 'Mike Johnson', nfcId: 'NFC-003' },
];

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Simulate authentication
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Create a mock JWT token (in production, use proper JWT library)
    const token = Buffer.from(JSON.stringify({ 
      id: user.id, 
      email: user.email, 
      role: user.role 
    })).toString('base64');

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      user: userWithoutPassword,
      token,
      message: 'Login successful'
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
