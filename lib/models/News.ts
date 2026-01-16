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
  deletedAt?: Date;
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
    deletedAt: {
      type: Date,
      default: null,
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
