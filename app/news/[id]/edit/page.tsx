'use client';

import { useEffect, useState, use } from 'react';
import Header from '@/components/Header';
import NewsForm from '@/components/NewsForm';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditNewsPage(props: Props) {
  const params = use(props.params);
  const [news, setNews] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await api.get(`/news/${params.id}`);
        setNews(response.data);
        
        // Check ownership
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
          const user = JSON.parse(userStr);
          if (user._id !== response.data.authorId) {
            toast.error('You are not authorized to edit this post');
            router.push(`/news/${params.id}`);
          }
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Failed to fetch news', error);
        toast.error('Failed to load news');
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!news) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Post</h1>
        <NewsForm initialData={news} isEdit={true} />
      </main>
    </div>
  );
}
