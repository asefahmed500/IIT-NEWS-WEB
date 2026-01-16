import { z } from 'zod';

export const createNewsSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  body: z.string().min(20, 'Body must be at least 20 characters').max(5000),
});

export const updateNewsSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200).optional(),
  body: z.string().min(20, 'Body must be at least 20 characters').max(5000).optional(),
});

export const addCommentSchema = z.object({
  text: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment must be under 1000 characters'),
});

export type CreateNewsInput = z.infer<typeof createNewsSchema>;
export type UpdateNewsInput = z.infer<typeof updateNewsSchema>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;
