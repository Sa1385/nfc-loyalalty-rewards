import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role } = await request.json();

    // Mock registration - in production, save to database
    const newUser = {
      id: `user-${Date.now()}`,
      email,
      name,
      role: role || 'customer',
      nfcId: `NFC-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };

    // Create mock token
    const token = Buffer.from(JSON.stringify({ 
      id: newUser.id, 
      email: newUser.email, 
      role: newUser.role 
    })).toString('base64');

    return NextResponse.json({
      user: newUser,
      token,
      message: 'Registration successful'
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    );
  }
}
