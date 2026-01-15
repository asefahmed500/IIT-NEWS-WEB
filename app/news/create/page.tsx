'use client';

import Header from '@/components/Header';
import NewsForm from '@/components/NewsForm';

export default function CreateNewsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Post</h1>
        <NewsForm />
      </main>
    </div>
  );
}
