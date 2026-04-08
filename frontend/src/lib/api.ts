import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse } from '@/types/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Handle unauthorized
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login';
      }
    }

    return Promise.reject(error);
  }
);

export const apiCall = async <T>(
  method: 'get' | 'post' | 'put' | 'delete' | 'patch',
  url: string,
  data?: unknown,
  config?: unknown
): Promise<T> => {
  try {
    const response = await api[method]<ApiResponse<T>>(url, data, config);

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    throw new Error(response.data.error?.message || 'Az API hibát adott vissza');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.error?.message || error.message || 'Ismeretlen hiba';
      throw new Error(message);
    }

    throw error;
  }
};

export const get = async <T>(url: string, config?: unknown): Promise<T> => {
  return apiCall<T>('get', url, undefined, config);
};

export const post = async <T>(url: string, data?: unknown, config?: unknown): Promise<T> => {
  return apiCall<T>('post', url, data, config);
};

export const put = async <T>(url: string, data?: unknown, config?: unknown): Promise<T> => {
  return apiCall<T>('put', url, data, config);
};

export const patch = async <T>(url: string, data?: unknown, config?: unknown): Promise<T> => {
  return apiCall<T>('patch', url, data, config);
};

export const del = async <T>(url: string, config?: unknown): Promise<T> => {
  return apiCall<T>('delete', url, undefined, config);
};

export const uploadFile = async (file: File, endpoint: string, additionalData?: Record<string, unknown>): Promise<{ url: string; documentId: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  if (additionalData) {
    Object.entries(additionalData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
  }

  try {
    const response = await api.post<{ url: string; documentId: string }>(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error?.message || 'Fájlfeltöltés sikertelen');
    }

    throw error;
  }
};

export default api;
