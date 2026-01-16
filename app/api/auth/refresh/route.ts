import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { verifyRefreshToken, generateAccessToken, generateRefreshToken, setAuthCookies, clearAuthCookies } from '@/lib/auth';

export async function POST() {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
    }

    const payload = verifyRefreshToken(refreshToken);
    if (!payload || typeof payload === 'string' || !('userId' in payload)) {
        // Token invalid/expired
        await clearAuthCookies();
        return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
    }

    const userId = (payload as { userId: string }).userId;

    const user = await User.findById(userId).select('+refreshToken');
    if (!user || user.refreshToken !== refreshToken) {
        // Token reused or user not found -> potential theft
        // In a strict rotation policy, we might want to invalidate all tokens for this user
        // user.refreshToken = null; 
        // await user.save();
        await clearAuthCookies();
        return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
    }

    // Token Rotation
    const newPayload = { userId: user._id, role: user.role };
    const newAccessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);

    user.refreshToken = newRefreshToken;
    await user.save();

    await setAuthCookies(newAccessToken, newRefreshToken);

    return NextResponse.json({ message: 'Token refreshed' }, { status: 200 });

  } catch (error) {
    console.error('Refresh error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
