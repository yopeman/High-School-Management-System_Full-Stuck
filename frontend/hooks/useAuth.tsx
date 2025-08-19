'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient, setStoredToken, removeStoredToken } from '@/lib/api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'parent' | 'student';
  phone?: string;
  address?: string;
  profile_image?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Removed mock users. Authentication now uses backend JWT exclusively.

// Helper functions for cookie management
const setCookie = (name: string, value: string, days: number = 7) => {
  if (typeof window !== 'undefined') {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
  }
};

const getCookie = (name: string): string | null => {
  if (typeof window !== 'undefined') {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
  }
  return null;
};

const removeCookie = (name: string) => {
  if (typeof window !== 'undefined') {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Login using backend JWT only
  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('🔐 Login attempt:', { email });

      const response = await apiClient.login(email, password);
      if (response.success && response.data) {
        const { user: backendUser, token: jwtToken } = response.data;

        // Persist token and role for middleware checks
        setStoredToken(jwtToken);
        setCookie('authToken', jwtToken, 7);
        setCookie('authRole', backendUser.role, 7);
        apiClient.setToken(jwtToken);

        setToken(jwtToken);
        setUser(backendUser);
        console.log('✅ Backend login successful:', backendUser);
        return true;
      }
      setError(response.error || 'Invalid email or password');
      return false;
    } catch (error) {
      console.error('❌ Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during login';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    console.log('🚪 Logging out user');
    
    try {
      // Clear all auth state
      setUser(null);
      setToken(null);
      removeStoredToken();
      removeCookie('authToken');
      removeCookie('authRole');
      apiClient.clearToken();
      
      console.log('✅ Auth state cleared successfully');
      
      // Redirect to login page
      if (typeof window !== 'undefined') {
        console.log('🔄 Redirecting to login page...');
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('❌ Error during logout:', error);
      // Force redirect even if there's an error
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  };

  const clearError = () => {
    setError(null);
  };

  // Check for existing token on mount (JWT only)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check both localStorage and cookies
        const storedToken = localStorage.getItem('authToken') || getCookie('authToken');
        if (!storedToken) {
          setIsLoading(false);
          return;
        }

        // Hydrate immediately from role cookie to avoid UI stall
        const roleFromCookie = getCookie('authRole') as User['role'] | null;
        apiClient.setToken(storedToken);
        setToken(storedToken);
        if (roleFromCookie) {
          setUser((prev) => prev ?? { id: -1, name: '', email: '', role: roleFromCookie });
        }

        // Validate JWT by calling backend /auth/me in the background
        Promise.resolve().then(async () => {
          const me = await apiClient.getCurrentUser();
          if (me.success && me.data) {
            setUser(me.data as any);
            setStoredToken(storedToken);
            setCookie('authToken', storedToken, 7);
            const role = (me.data as any).role as User['role'];
            if (role) setCookie('authRole', role, 7);
          } else {
            removeStoredToken();
            removeCookie('authToken');
            removeCookie('authRole');
            setUser(null);
            setToken(null);
          }
        });
      } catch (error) {
        console.error('❌ Error checking auth:', error);
        removeStoredToken();
        removeCookie('authToken');
        removeCookie('authRole');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    error,
    login,
    logout,
    clearError,
    setUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
