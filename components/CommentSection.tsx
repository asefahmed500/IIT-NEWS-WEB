'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addCommentSchema, type AddCommentInput } from '@/lib/validations/news.validation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { User as UserIcon } from 'lucide-react';
import Link from 'next/link';

interface CommentSectionProps {
  newsId: string;
  comments: any[];
  onCommentAdded: (comment: any) => void;
}

export default function CommentSection({ newsId, comments, onCommentAdded }: CommentSectionProps) {
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddCommentInput>({
    resolver: zodResolver(addCommentSchema),
  });

  const onSubmit = async (data: AddCommentInput) => {
    if (!currentUser) {
      toast.error('You must be logged in to comment');
      return;
    }

    try {
      // Ensure userId is set from currentUser, though zod schema expects it in body
      // We can merge it here
      const payload = { ...data, userId: currentUser._id };
      
      const response = await api.post(`/news/${newsId}/comments`, payload);
      onCommentAdded(response.data);
      reset();
      toast.success('Comment added!');
    } catch (error: any) {
      console.error('Failed to add comment', error);
      toast.error('Failed to add comment');
    }
  };

  return (
    <div className="mt-8 border-t border-gray-200 pt-8">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Comments ({comments.length})</h3>

      <div className="space-y-6 mb-8">
        {comments.length > 0 ? (
          comments.map((comment: any) => (
            <div key={comment.id} className="flex space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-gray-500" />
                </div>
              </div>
              <div className="flex-1 bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-gray-900">{comment.userName}</h4>
                  <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-700">{comment.text}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 italic">No comments yet.</p>
        )}
      </div>

      {currentUser ? (
        <form onSubmit={handleSubmit((data) => onSubmit({ ...data, userId: currentUser._id }))} className="mt-4">
          <input type="hidden" value={currentUser._id} {...register('userId')} />
          <div>
            <label htmlFor="comment" className="sr-only">Add a comment</label>
            <textarea
              id="comment"
              rows={3}
              className={`block w-full rounded-md border ${
                errors.text ? 'border-red-500' : 'border-gray-300'
              } shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2`}
              placeholder="Add your comment..."
              {...register('text')}
            />
            {errors.text && (
              <p className="mt-1 text-sm text-red-500">{errors.text.message}</p>
            )}
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-blue-50 p-4 rounded-md">
          <p className="text-sm text-blue-700">
            Please <Link href="/login" className="font-bold underline">log in</Link> to leave a comment.
          </p>
        </div>
      )}
    </div>
  );
}
