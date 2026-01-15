'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, User as UserIcon, Newspaper } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // Check localStorage on mount
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {
        console.error('Error parsing user', e);
      }
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
    toast.success('Logged out successfully');
    router.push('/login');
  };

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/" className="flex-shrink-0 flex items-center text-blue-600 font-bold text-xl">
              <Newspaper className="h-8 w-8 mr-2" />
              IIT News
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="flex items-center text-gray-700">
                  <UserIcon className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">Logged in as: {user.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-full text-gray-500 hover:text-red-600 focus:outline-none"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="text-gray-500 hover:text-blue-600 font-medium text-sm"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
