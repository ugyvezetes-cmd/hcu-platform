'use client';

import { useState, useCallback } from 'react';
import { HcuUnit } from '@/types';
import { get } from '@/lib/api';

interface UseHcuReturn {
  hcuUnit: HcuUnit | null;
  isLoading: boolean;
  error: Error | null;
  searchHcu: (serialNumber: string) => Promise<void>;
  getHcu: (id: string) => Promise<void>;
}

export const useHcu = (): UseHcuReturn => {
  const [hcuUnit, setHcuUnit] = useState<HcuUnit | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const searchHcu = useCallback(async (serialNumber: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const unit = await get<HcuUnit>('/hcu/search', {
        params: { serialNumber },
      });

      setHcuUnit(unit);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('HCU keresése sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getHcu = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const unit = await get<HcuUnit>(`/hcu/${id}`);
      setHcuUnit(unit);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('HCU lekérése sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    hcuUnit,
    isLoading,
    error,
    searchHcu,
    getHcu,
  };
};
