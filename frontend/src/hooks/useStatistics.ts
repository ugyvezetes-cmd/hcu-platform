'use client';

import { useState, useCallback, useEffect } from 'react';
import { Statistics } from '@/types';
import { get } from '@/lib/api';

interface UseStatisticsReturn {
  statistics: Statistics | null;
  isLoading: boolean;
  error: Error | null;
  fetchStatistics: () => Promise<void>;
}

export const useStatistics = (): UseStatisticsReturn => {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchStatistics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const stats = await get<Statistics>('/statistics');
      setStatistics(stats);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Statisztikák lekérése sikertelen');
      setError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  return {
    statistics,
    isLoading,
    error,
    fetchStatistics,
  };
};
