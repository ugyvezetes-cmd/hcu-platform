'use client';

import { useState, useCallback, useEffect } from 'react';
import { Project } from '@/types';
import { PaginatedResponse, PaginationParams, FilterParams } from '@/types/api';
import { get, post, put, del } from '@/lib/api';

interface UseProjectsReturn {
  projects: Project[];
  total: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  error: Error | null;
  fetchProjects: (params?: PaginationParams & FilterParams) => Promise<void>;
  getProject: (id: string) => Promise<Project>;
  createProject: (data: unknown) => Promise<Project>;
  updateProject: (id: string, data: unknown) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
}

export const useProjects = (): UseProjectsReturn => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchProjects = useCallback(async (params?: PaginationParams & FilterParams) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await get<PaginatedResponse<Project>>('/projects', {
        params: {
          page: params?.page || page,
          pageSize: params?.pageSize || pageSize,
          ...params,
        },
      });

      setProjects(response.items);
      setTotal(response.total);
      setPage(response.page);
      setPageSize(response.pageSize);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Projektek lekérése sikertelen');
      setError(error);
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize]);

  const getProject = useCallback(async (id: string): Promise<Project> => {
    setIsLoading(true);
    setError(null);

    try {
      const project = await get<Project>(`/projects/${id}`);
      return project;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Projekt lekérése sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createProject = useCallback(async (data: unknown): Promise<Project> => {
    setIsLoading(true);
    setError(null);

    try {
      const project = await post<Project>('/projects', data);
      setProjects([...projects, project]);
      return project;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Projekt létrehozása sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [projects]);

  const updateProject = useCallback(async (id: string, data: unknown): Promise<Project> => {
    setIsLoading(true);
    setError(null);

    try {
      const project = await put<Project>(`/projects/${id}`, data);
      setProjects(projects.map((p) => (p.id === id ? project : p)));
      return project;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Projekt frissítése sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [projects]);

  const deleteProject = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await del(`/projects/${id}`);
      setProjects(projects.filter((p) => p.id !== id));
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Projekt törlése sikertelen');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [projects]);

  return {
    projects,
    total,
    page,
    pageSize,
    isLoading,
    error,
    fetchProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
  };
};
