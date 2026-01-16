import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import News from '@/lib/models/News';
import User from '@/lib/models/User';
import { createNewsSchema } from '@/lib/validations/news.validation';
import { ZodError } from 'zod';
import { logAudit } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = { deletedAt: null };
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const [news, total] = await Promise.all([
      News.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      News.countDocuments(query),
    ]);

    return NextResponse.json({
      news,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('GET /api/news error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    // Check Auth via Headers (set by Middleware)
    const userId = request.headers.get('x-user-id');
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate with Zod
    const validatedData = createNewsSchema.parse(body);

    // Fetch author name
    const author = await User.findById(userId);
    if (!author) {
      return NextResponse.json(
        { error: 'Author not found' },
        { status: 404 }
      );
    }

    // Create news
    const news = await News.create({
      ...validatedData,
      authorId: userId,
      authorName: author.name,
      comments: [],
    });

    await logAudit(userId, 'CREATE_NEWS', `Created news: ${news._id}`);

    return NextResponse.json(news, { status: 201 });
  } catch (error) {
    console.error('POST /api/news caught error:', error);
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    console.error('POST /api/news final error:', error);
    return NextResponse.json(
      { error: 'Failed to create news' },
      { status: 500 }
    );
  }
}