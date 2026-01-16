import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { verifyAccessToken } from '@/lib/auth';

export async function GET() {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;

    if (!accessToken) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const payload = verifyAccessToken(accessToken);
    if (!payload || typeof payload === 'string' || !('userId' in payload)) {
        return NextResponse.json({ user: null }, { status: 401 });
    }

    const userId = (payload as { userId: string }).userId;

    const user = await User.findById(userId);
    if (!user) {
        return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        }
    }, { status: 200 });

  } catch (error) {
    console.error('Me error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
