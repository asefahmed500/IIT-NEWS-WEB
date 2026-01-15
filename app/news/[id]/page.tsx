'use client';

import { useEffect, useState, use } from 'react';
import Header from '@/components/Header';
import CommentSection from '@/components/CommentSection';
import api from '@/lib/api';
import { formatDistanceToNow, format } from 'date-fns';
import { User, Calendar, ArrowLeft, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface Props {
  params: Promise<{ id: string }>;
}

export default function NewsDetailPage(props: Props) {
  const params = use(props.params);
  const [news, setNews] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await api.get(`/news/${params.id}`);
        setNews(response.data);
      } catch (error) {
        console.error('Failed to fetch news', error);
        toast.error('Failed to load news');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
    
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, [params.id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.delete(`/news/${params.id}`);
      toast.success('News deleted successfully');
      router.push('/');
    } catch (error) {
      toast.error('Failed to delete news');
    }
  };

  const handleCommentAdded = (newComment: any) => {
    setNews((prev: any) => ({
      ...prev,
      comments: [...prev.comments, newComment],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto py-10 px-4 text-center">
          <h1 className="text-2xl font-bold text-gray-900">News not found</h1>
          <Link href="/" className="mt-4 inline-block text-blue-600 hover:text-blue-500">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isAuthor = currentUser && currentUser._id === news.authorId;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-700 flex items-center">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Home
          </Link>
        </div>

        <article className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{news.title}</h1>
            
            <div className="flex items-center justify-between text-sm text-gray-500 mb-8 pb-8 border-b border-gray-200">
              <div className="flex items-center space-x-6">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  <span className="font-medium text-gray-900">{news.authorName}</span>
                </div>
                <div className="flex items-center" title={format(new Date(news.createdAt), 'PPpp')}>
                  <Calendar className="h-4 w-4 mr-2" />
                  {formatDistanceToNow(new Date(news.createdAt), { addSuffix: true })}
                </div>
              </div>

              {isAuthor && (
                <div className="flex space-x-3">
                  <Link
                    href={`/news/${news._id}/edit`}
                    className="flex items-center text-blue-600 hover:text-blue-500"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="flex items-center text-red-600 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            <div className="prose max-w-none text-gray-800 whitespace-pre-wrap">
              {news.body}
            </div>

            <CommentSection 
              newsId={news._id} 
              comments={news.comments} 
              onCommentAdded={handleCommentAdded} 
            />
          </div>
        </article>
      </main>
    </div>
  );
}
