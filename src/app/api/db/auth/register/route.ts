import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';

function generateNfcId(): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'NFC-';
  for (let i = 0; i < 9; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role = 'customer', businessName } = body;

    // Validate required fields
    if (!email || !password || !name) {
      return NextResponse.json(
        { 
          error: 'Email, password, and name are required',
          code: 'MISSING_REQUIRED_FIELDS'
        },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedEmail = email.trim().toLowerCase();
    const sanitizedName = name.trim();
    const sanitizedRole = role === 'merchant' ? 'merchant' : 'customer';

    // Check if email already exists
    const existingUser = await db.select()
      .from(users)
      .where(eq(users.email, sanitizedEmail))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { 
          error: 'Email already registered',
          code: 'EMAIL_EXISTS'
        },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate NFC ID for customers only
    const nfcId = sanitizedRole === 'customer' ? generateNfcId() : null;

    // Prepare user data
    const userData: any = {
      email: sanitizedEmail,
      password: hashedPassword,
      name: sanitizedName,
      role: sanitizedRole,
      nfcId: nfcId,
      businessName: sanitizedRole === 'merchant' && businessName ? businessName.trim() : null,
      createdAt: new Date().toISOString(),
    };

    // Insert new user
    const newUser = await db.insert(users)
      .values(userData)
      .returning();

    if (newUser.length === 0) {
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      );
    }

    const createdUser = newUser[0];

    // Create simple token by base64 encoding user info
    const tokenData = {
      id: createdUser.id,
      email: createdUser.email,
      role: createdUser.role
    };
    const token = Buffer.from(JSON.stringify(tokenData)).toString('base64');

    // Remove password from response
    const { password: _, ...userWithoutPassword } = createdUser;

    return NextResponse.json(
      {
        user: userWithoutPassword,
        token,
        message: 'Registration successful'
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}