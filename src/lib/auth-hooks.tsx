'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin';
}

export function useAuth(requiredRole?: 'admin') {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('auth-token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);

      if (requiredRole && parsedUser.role !== requiredRole) {
        router.push('/auth');
        return;
      }

      setUser(parsedUser);
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/auth');
    } finally {
      setLoading(false);
    }
  }, [router, requiredRole]);

  const logout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user');
    router.push('/auth');
  };

  return { user, loading, logout };
}

// Higher Order Component สำหรับ protect pages
export function withPageAuth<T extends object>(
  WrappedComponent: React.ComponentType<T>,
  requiredRole?: 'admin'
) {
  return function AuthenticatedComponent(props: T) {
    const { user, loading } = useAuth(requiredRole);

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
            <p className="mt-4 text-gray-600">กำลังตรวจสอบสิทธิ์...</p>
          </div>
        </div>
      );
    }

    if (!user) {
      return null; // จะ redirect ไป /auth
    }

    return <WrappedComponent {...props} />;
  };
}
