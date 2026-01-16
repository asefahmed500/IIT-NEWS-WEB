import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { loginSchema } from '@/lib/validations/auth.validation';
import { comparePassword, generateAccessToken, generateRefreshToken, setAuthCookies } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.issues },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    // Explicitly select password and refreshToken because they are select: false
    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, user.password!);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const payload = { userId: user._id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Save refresh token to database
    user.refreshToken = refreshToken;
    await user.save();

    await setAuthCookies(accessToken, refreshToken);

    // Audit Log
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    await logAudit(user._id.toString(), 'LOGIN', 'User logged in', ip);

    return NextResponse.json(
      {
        message: 'Login successful',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
