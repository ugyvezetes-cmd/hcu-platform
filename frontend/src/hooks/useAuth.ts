'use client';

import { useState, useCallback, useEffect } from 'react';
import { User } from '@/types';
import { post, get } from '@/lib/api';

interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: unknown) => Promise<void>;
  refetchUser: () => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');

        if (token) {
          const userData = await get<User>('/auth/me');
          setUser(userData);
        }
      } catch (err) {
        localStorage.removeItem('authToken');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await post<{ user: User; token: string }>('/auth/login', {
        email,
        password,
      });

      localStorage.setItem('authToken', response.token);
      setUser(response.user);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Bejelentkezés sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);

    try {
      await post('/auth/logout', {});
    } catch (err) {
      console.error('Kijelentkezés hiba:', err);
    } finally {
      localStorage.removeItem('authToken');
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: unknown) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await post<{ user: User; token: string }>('/auth/register', data);

      localStorage.setItem('authToken', response.token);
      setUser(response.user);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Regisztráció sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refetchUser = useCallback(async () => {
    try {
      const userData = await get<User>('/auth/me');
      setUser(userData);
    } catch (err) {
      console.error('Felhasználó frissítése sikertelen:', err);
    }
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    logout,
    register,
    refetchUser,
  };
};
