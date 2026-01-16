import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import News from '@/lib/models/News';
import User from '@/lib/models/User';
import { z } from 'zod';
import { nanoid } from 'nanoid';

const addCommentSchema = z.object({
  text: z.string().min(1).max(1000),
});

interface Props {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, props: Props) {
  const params = await props.params;
  try {
    await connectDB();
    
    // Auth Check
    const userId = request.headers.get('x-user-id');
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized: Missing x-user-id header from middleware' }, { status: 401 });
    }

    const body = await request.json();
    const result = addCommentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.issues },
        { status: 400 }
      );
    }

    const { text } = result.data;

    const [news, user] = await Promise.all([
      News.findById(params.id),
      User.findById(userId),
    ]);

    if (!news) {
      return NextResponse.json({ error: 'News not found' }, { status: 404 });
    }
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const newComment = {
      id: nanoid(),
      text,
      userId: user._id,
      userName: user.name,
      createdAt: new Date(),
    };

    news.comments.push(newComment);
    await news.save();

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    console.error(`POST /api/news/${params.id}/comments error:`, error);
    return NextResponse.json(
      { error: 'Failed to add comment' },
      { status: 500 }
    );
  }
}