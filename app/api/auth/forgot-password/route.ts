import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { forgotPasswordSchema } from '@/lib/validations/auth.validation';
import { randomBytes } from 'crypto';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    const user = await User.findOne({ email: result.data.email });
    if (!user) {
      // Don't reveal user existence
      return NextResponse.json({ message: 'If user exists, email sent' }, { status: 200 });
    }

    // Generate token
    const resetToken = randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
    await user.save();

    // Mock Email Sending
    console.log(`[Mock Email] Password reset token for ${user.email}: ${resetToken}`);
    
    await logAudit(user._id.toString(), 'FORGOT_PASSWORD', 'Requested password reset');

    return NextResponse.json({ message: 'If user exists, email sent', mockToken: resetToken }, { status: 200 });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
