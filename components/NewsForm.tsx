'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createNewsSchema, type CreateNewsInput } from '@/lib/validations/news.validation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface NewsFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export default function NewsForm({ initialData, isEdit = false }: NewsFormProps) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<CreateNewsInput>({
    resolver: zodResolver(createNewsSchema),
    defaultValues: initialData || {},
  });

  const bodyLength = watch('body')?.length || 0;

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      if (!isEdit) {
        setValue('authorId', user._id);
      }
    } else {
      toast.error('You must be logged in to post news');
      router.push('/login');
    }
  }, [setValue, isEdit, router]);

  const onSubmit = async (data: CreateNewsInput) => {
    try {
      if (isEdit && initialData?._id) {
        await api.patch(`/news/${initialData._id}`, data);
        toast.success('News updated successfully!');
        router.push(`/news/${initialData._id}`);
      } else {
        await api.post('/news', data);
        toast.success('News created successfully!');
        router.push('/');
      }
    } catch (error: any) {
      console.error('Error submitting form', error);
      toast.error(error.response?.data?.error || 'Failed to submit news');
    }
  };

  if (!currentUser) {
    return null; // or loading
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white p-6 rounded-lg shadow">
      {/* Hidden authorId field */}
      <input type="hidden" {...register('authorId')} />

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          id="title"
          type="text"
          {...register('title')}
          className={`mt-1 block w-full border ${
            errors.title ? 'border-red-500' : 'border-gray-300'
          } rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="body" className="block text-sm font-medium text-gray-700">
          Body
        </label>
        <textarea
          id="body"
          rows={10}
          {...register('body')}
          className={`mt-1 block w-full border ${
            errors.body ? 'border-red-500' : 'border-gray-300'
          } rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
        />
        <div className="flex justify-between mt-1">
          {errors.body ? (
            <p className="text-sm text-red-500">{errors.body.message}</p>
          ) : (
            <span></span>
          )}
          <p className="text-sm text-gray-500">
            {bodyLength} / 5000 characters
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isSubmitting ? (isEdit ? 'Updating...' : 'Publishing...') : (isEdit ? 'Update News' : 'Publish News')}
        </button>
      </div>
    </form>
  );
}
