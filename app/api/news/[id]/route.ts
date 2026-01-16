import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import News from '@/lib/models/News';
import { updateNewsSchema } from '@/lib/validations/news.validation';
import { ZodError } from 'zod';

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, props: Props) {
  const params = await props.params;
  try {
    await connectDB();
    const news = await News.findById(params.id).lean();

    if (!news) {
      return NextResponse.json({ error: 'News not found' }, { status: 404 });
    }

    return NextResponse.json(news);
  } catch (error) {
    console.error(`GET /api/news/${params.id} error:`, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, props: Props) {
  const params = await props.params;
  try {
    await connectDB();
    
    // Auth Check
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized: Missing x-user-id header from middleware' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateNewsSchema.parse(body);

    const news = await News.findById(params.id);
    if (!news) {
        return NextResponse.json({ error: 'News not found' }, { status: 404 });
    }

    // Ownership Check
    if (news.authorId !== userId && userRole !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    Object.assign(news, validatedData);
    await news.save();

    return NextResponse.json(news);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    console.error(`PATCH /api/news/${params.id} error:`, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, props: Props) {
  const params = await props.params;
  try {
    await connectDB();

    // Auth Check
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const news = await News.findById(params.id);
    if (!news) {
      return NextResponse.json({ error: 'News not found' }, { status: 404 });
    }

    // Ownership Check
    if (news.authorId !== userId && userRole !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Soft Delete
    news.deletedAt = new Date();
    await news.save();

    return NextResponse.json({ message: 'News deleted successfully' });
  } catch (error) {
    console.error(`DELETE /api/news/${params.id} error:`, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}