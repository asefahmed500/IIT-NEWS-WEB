'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Calendar, User, Edit, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface NewsCardProps {
  news: {
    _id: string;
    title: string;
    body: string;
    authorId: string;
    authorName: string;
    createdAt: string;
    comments: any[];
  };
  onDelete?: () => void;
}

export default function NewsCard({ news, onDelete }: NewsCardProps) {
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {
        console.error('Error parsing user', e);
      }
    }
  }, []);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent link navigation
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.delete(`/news/${news._id}`);
      toast.success('News deleted successfully');
      if (onDelete) onDelete();
    } catch (error) {
      toast.error('Failed to delete news');
    }
  };

  const isAuthor = currentUser && currentUser._id === news.authorId;

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-200 flex flex-col h-full">
      <div className="p-6 flex-1">
        <div className="flex justify-between items-start">
          <Link href={`/news/${news._id}`} className="block flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-2 hover:text-blue-600 line-clamp-2">
              {news.title}
            </h3>
          </Link>
        </div>
        
        <p className="text-gray-600 mb-4 line-clamp-3">
          {news.body}
        </p>
        
        <div className="flex items-center text-sm text-gray-500 space-x-4 mb-4">
          <div className="flex items-center">
            <User className="h-4 w-4 mr-1" />
            {news.authorName}
          </div>
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            {formatDistanceToNow(new Date(news.createdAt), { addSuffix: true })}
          </div>
          <div className="flex items-center">
            <MessageSquare className="h-4 w-4 mr-1" />
            {news.comments.length}
          </div>
        </div>
      </div>

      {isAuthor && (
        <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3 border-t border-gray-100">
          <Link
            href={`/news/${news._id}/edit`}
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 font-medium"
          >
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="inline-flex items-center text-sm text-red-600 hover:text-red-500 font-medium"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}