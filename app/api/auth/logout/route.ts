import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { clearAuthCookies } from '@/lib/auth';

export async function POST() {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (refreshToken) {
        // Best effort to remove from DB, but don't fail if we can't find user
        // We might need to verify token to get userId, but if it's expired we still want to logout.
        // So we might search by refreshToken string if we want to be precise, or just rely on cookie clearing.
        // Since we store token in DB, let's try to remove it.
        const user = await User.findOne({ refreshToken });
        if (user) {
            user.refreshToken = undefined;
            await user.save();
        }
    }

    await clearAuthCookies();
    return NextResponse.json({ message: 'Logged out successfully' }, { status: 200 });

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
