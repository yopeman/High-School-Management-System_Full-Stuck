'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  allowedRoles = [], 
  redirectTo = '/login' 
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      console.log('🔒 ProtectedRoute check:', { user, allowedRoles, isLoading });
      
      // If user is not authenticated, redirect to login
      if (!user) {
        console.log('❌ No user, redirecting to login');
        router.push(redirectTo);
        return;
      }

      // If specific roles are required and user's role is not allowed
      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        console.log('❌ User role not allowed:', { userRole: user.role, allowedRoles });
        // Redirect to appropriate dashboard based on user's role
        router.push(`/dashboard/${user.role}`);
        return;
      }
      
      console.log('✅ User authenticated and authorized');
    }
  }, [user, isLoading, allowedRoles, redirectTo, router]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If user is not authenticated, don't render children
  if (!user) {
    return null;
  }

  // If specific roles are required and user's role is not allowed, don't render children
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return null;
  }

  // User is authenticated and has the required role, render children
  return <>{children}</>;
}
