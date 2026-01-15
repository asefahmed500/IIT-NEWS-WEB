import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import News from '@/lib/models/News';
import User from '@/lib/models/User';
import { addCommentSchema } from '@/lib/validations/news.validation';
import { ZodError } from 'zod';
import { nanoid } from 'nanoid';

interface Props {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, props: Props) {
  const params = await props.params;
  try {
    await connectDB();
    const body = await request.json();

    const validatedData = addCommentSchema.parse(body);

    const user = await User.findById(validatedData.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const newComment = {
      id: nanoid(),
      text: validatedData.text,
      userId: validatedData.userId,
      userName: user.name,
      createdAt: new Date(),
    };

    const news = await News.findByIdAndUpdate(
      params.id,
      { $push: { comments: newComment } },
      { new: true }
    );

    if (!news) {
      return NextResponse.json({ error: 'News not found' }, { status: 404 });
    }

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: (error as any).errors },
        { status: 400 }
      );
    }
    console.error(`POST /api/news/${params.id}/comments error:`, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
