# Updated PRD: News Portal with Mongoose & Backend Libraries

## Technology Stack for Mongoose Implementation

### Core Backend Libraries

```json
{
  "dependencies": {
    // Database
    "mongoose": "^8.0.0",
    
    // Validation
    "zod": "^3.22.4",
    
    // Authentication (for future real auth)
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    
    // Environment variables
    "dotenv": "^16.3.1",
    
    // Date handling
    "date-fns": "^3.0.0",
    
    // HTTP client (for frontend API calls)
    "axios": "^1.6.0",
    
    // Form handling (frontend)
    "react-hook-form": "^7.49.0",
    "@hookform/resolvers": "^3.3.0",
    
    // Toast notifications
    "react-hot-toast": "^2.4.1",
    
    // Icons
    "lucide-react": "^0.300.0",
    
    // Utility
    "nanoid": "^5.0.0"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/jsonwebtoken": "^9.0.5"
  }
}
```

---

## Updated Architecture with Mongoose

### File Structure

```
news-portal/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── users/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   └── news/
│   │   │       ├── route.ts
│   │   │       └── [id]/route.ts
│   │   ├── login/page.tsx
│   │   ├── news/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   ├── edit/[id]/page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── NewsCard.tsx
│   │   ├── CommentSection.tsx
│   │   ├── NewsForm.tsx
│   │   └── Header.tsx
│   ├── lib/
│   │   ├── mongodb.ts           # MongoDB connection
│   │   ├── models/              # Mongoose models
│   │   │   ├── User.ts
│   │   │   └── News.ts
│   │   ├── validations/         # Zod schemas
│   │   │   ├── user.validation.ts
│   │   │   └── news.validation.ts
│   │   ├── types.ts             # TypeScript types
│   │   └── utils.ts             # Helper functions
│   └── hooks/
│       └── useAuth.ts
├── .env.local
├── package.json
└── tsconfig.json
```

---

## Library Usage Details

### 1. **Mongoose** - MongoDB ODM

**Purpose:** Database modeling, schema validation, and queries

**Usage:**

```typescript
// src/lib/mongodb.ts
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in .env.local');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;
```

---

### 2. **Zod** - Schema Validation

**Purpose:** Request/response validation, type-safe form handling

**Why Zod over Mongoose validation:**
- Type inference for TypeScript
- Better error messages
- Works on both client and server
- Separates business logic from database schema
- Better for API validation

**Usage:**

```typescript
// src/lib/validations/news.validation.ts
import { z } from 'zod';

export const createNewsSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be under 200 characters')
    .trim(),
  
  body: z
    .string()
    .min(20, 'Body must be at least 20 characters')
    .max(5000, 'Body must be under 5000 characters')
    .trim(),
  
  authorId: z.string().min(1, 'Author ID is required'),
});

export const updateNewsSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be under 200 characters')
    .trim()
    .optional(),
  
  body: z
    .string()
    .min(20, 'Body must be at least 20 characters')
    .max(5000, 'Body must be under 5000 characters')
    .trim()
    .optional(),
});

export const addCommentSchema = z.object({
  text: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(1000, 'Comment must be under 1000 characters')
    .trim(),
  
  userId: z.string().min(1, 'User ID is required'),
});

export type CreateNewsInput = z.infer<typeof createNewsSchema>;
export type UpdateNewsInput = z.infer<typeof updateNewsSchema>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;
```

---

### 3. **React Hook Form** - Form Management

**Purpose:** Form state management, validation integration with Zod

**Why React Hook Form:**
- Better performance (uncontrolled components)
- Easy Zod integration via `@hookform/resolvers`
- Built-in error handling
- Less boilerplate than manual state management

**Usage:**

```typescript
// src/app/news/create/page.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createNewsSchema, type CreateNewsInput } from '@/lib/validations/news.validation';

export default function CreateNewsPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CreateNewsInput>({
    resolver: zodResolver(createNewsSchema),
  });

  const bodyLength = watch('body')?.length || 0;

  const onSubmit = async (data: CreateNewsInput) => {
    // Handle submission
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          {...register('title')}
          className={errors.title ? 'border-red-500' : ''}
        />
        {errors.title && (
          <p className="text-red-500 text-sm">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="body">Body</label>
        <textarea
          id="body"
          {...register('body')}
          rows={10}
          className={errors.body ? 'border-red-500' : ''}
        />
        <p className="text-sm text-gray-500">
          {bodyLength} / 5000 characters
        </p>
        {errors.body && (
          <p className="text-red-500 text-sm">{errors.body.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {isSubmitting ? 'Creating...' : 'Create News'}
      </button>
    </form>
  );
}
```

---

### 4. **Axios** - HTTP Client

**Purpose:** API calls from frontend to backend

**Why Axios over fetch:**
- Automatic JSON transformation
- Better error handling
- Request/response interceptors
- Timeout support
- More intuitive API

**Usage:**

```typescript
// src/lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (add auth token if needed)
api.interceptors.request.use(
  (config) => {
    // Add user ID from localStorage if needed
    const user = localStorage.getItem('currentUser');
    if (user) {
      const { id } = JSON.parse(user);
      config.headers['X-User-Id'] = id;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor (handle errors)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Usage in components
export const newsApi = {
  getAll: () => api.get('/news'),
  getById: (id: string) => api.get(`/news/${id}`),
  create: (data: CreateNewsInput) => api.post('/news', data),
  update: (id: string, data: UpdateNewsInput) => api.patch(`/news/${id}`, data),
  delete: (id: string) => api.delete(`/news/${id}`),
  addComment: (id: string, comment: AddCommentInput) =>
    api.patch(`/news/${id}`, { action: 'add_comment', comment }),
};
```

---

### 5. **React Hot Toast** - Notifications

**Purpose:** User feedback for actions (success, error, loading)

**Why React Hot Toast:**
- Lightweight
- Beautiful default styling
- Easy to use
- Promise-based toasts
- Customizable

**Usage:**

```typescript
// src/app/layout.tsx
import { Toaster } from 'react-hot-toast';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}

// Usage in components
import toast from 'react-hot-toast';

const handleDelete = async (id: string) => {
  try {
    await toast.promise(
      newsApi.delete(id),
      {
        loading: 'Deleting news...',
        success: 'News deleted successfully!',
        error: 'Failed to delete news',
      }
    );
    router.push('/news');
  } catch (error) {
    // Error already handled by toast
  }
};

// Or manual toast
toast.success('News created successfully!');
toast.error('Failed to create news');
toast.loading('Processing...');
```

---

### 6. **Lucide React** - Icons

**Purpose:** Icon library for UI

**Why Lucide React:**
- Tree-shakeable (only imports used icons)
- Consistent design
- TypeScript support
- Large icon collection

**Usage:**

```typescript
import { 
  Edit, 
  Trash2, 
  MessageSquare, 
  ArrowLeft,
  Plus,
  Search,
  LogOut
} from 'lucide-react';

// Usage
<button>
  <Edit className="w-4 h-4 mr-2" />
  Edit
</button>

<button>
  <Trash2 className="w-4 h-4 mr-2" />
  Delete
</button>
```

---

### 7. **Nanoid** - ID Generation

**Purpose:** Generate unique IDs for comments

**Why Nanoid:**
- Smaller than UUID
- URL-safe
- Fast
- Crypto-secure

**Usage:**

```typescript
import { nanoid } from 'nanoid';

// In API route when adding comment
const newComment = {
  id: nanoid(),
  text: commentText,
  userId,
  userName,
  createdAt: new Date(),
};
```

---

### 8. **date-fns** - Date Formatting

**Purpose:** Format dates for display

**Why date-fns:**
- Modular (tree-shakeable)
- Immutable
- TypeScript support
- Better than moment.js (smaller)

**Usage:**

```typescript
import { formatDistanceToNow, format } from 'date-fns';

// Relative time
const relativeTime = formatDistanceToNow(new Date(createdAt), { 
  addSuffix: true 
});
// "2 hours ago"

// Formatted date
const formattedDate = format(new Date(createdAt), 'MMM dd, yyyy');
// "Jan 15, 2024"
```

---

## Mongoose Models

### User Model

```typescript
// src/lib/models/User.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  avatar?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    avatar: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model recompilation in development
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
```

### News Model

```typescript
// src/lib/models/News.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IComment {
  id: string;
  text: string;
  userId: string;
  userName: string;
  createdAt: Date;
}

export interface INews extends Document {
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  comments: IComment[];
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    id: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    userId: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const NewsSchema = new Schema<INews>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    body: {
      type: String,
      required: [true, 'Body is required'],
      minlength: [20, 'Body must be at least 20 characters'],
      maxlength: [5000, 'Body cannot exceed 5000 characters'],
    },
    authorId: {
      type: String,
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      required: true,
    },
    comments: {
      type: [CommentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
NewsSchema.index({ createdAt: -1 });
NewsSchema.index({ title: 'text' }); // For text search

export default mongoose.models.News || mongoose.model<INews>('News', NewsSchema);
```

---

## API Route Example with All Libraries

```typescript
// src/app/api/news/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import News from '@/lib/models/News';
import User from '@/lib/models/User';
import { createNewsSchema } from '@/lib/validations/news.validation';
import { ZodError } from 'zod';

// GET /api/news - Get all news
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = { title: { $regex: search, $options: 'i' } };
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

// POST /api/news - Create news
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate with Zod
    const validatedData = createNewsSchema.parse(body);

    // Fetch author name
    const author = await User.findById(validatedData.authorId);
    if (!author) {
      return NextResponse.json(
        { error: 'Author not found' },
        { status: 404 }
      );
    }

    // Create news
    const news = await News.create({
      ...validatedData,
      authorName: author.name,
      comments: [],
    });

    return NextResponse.json(news, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        },
        { status: 400 }
      );
    }

    console.error('POST /api/news error:', error);
    return NextResponse.json(
      { error: 'Failed to create news' },
      { status: 500 }
    );
  }
}
```

---

## Environment Variables

```env
# .env.local

# MongoDB
MONGODB_URI=mongodb://localhost:27017/news-portal
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/news-portal

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Future (for real authentication)
# JWT_SECRET=your-secret-key
# NEXTAUTH_SECRET=your-nextauth-secret
```

---

## Installation & Setup

```bash
# Install all dependencies
npm install mongoose zod react-hook-form @hookform/resolvers axios react-hot-toast lucide-react nanoid date-fns bcryptjs jsonwebtoken dotenv

# Install dev dependencies
npm install -D @types/bcryptjs @types/jsonwebtoken

# Setup MongoDB locally (using Docker)
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or use MongoDB Atlas (cloud)
# Sign up at https://www.mongodb.com/cloud/atlas
# Create cluster and get connection string
```

---

## Summary: When to Use Each Library

| Library | Use Case | Alternative |
|---------|----------|-------------|
| **Mongoose** | MongoDB ODM, schema definition | Prisma (supports multiple DBs) |
| **Zod** | Input validation (API + forms) | Yup, Joi (less TS support) |
| **React Hook Form** | Form state management | Formik (more verbose) |
| **Axios** | HTTP requests | fetch (built-in, less features) |
| **React Hot Toast** | Notifications | react-toastify (heavier) |
| **Lucide React** | Icons | react-icons, heroicons |
| **Nanoid** | ID generation | uuid (larger) |
| **date-fns** | Date formatting | day.js, moment (deprecated) |

---

This stack provides:
- ✅ **Type Safety**: TypeScript + Zod
- ✅ **Performance**: React Hook Form (uncontrolled), Mongoose indexes
- ✅ **Developer Experience**: Great error messages, autocomplete
- ✅ **Production Ready**: Battle-tested libraries
- ✅ **Bundle Size**: Tree-shakeable, optimized

