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
