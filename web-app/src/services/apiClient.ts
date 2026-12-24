import axios, { AxiosError } from 'axios';

const BASE_URL = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000');

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Let callers handle invalid credentials on login, or clear expired session if needed
    }
    return Promise.reject(error);
  }
);

export function getMediaUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_URL}${normalized}`;
}

export function extractApiError(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string; detail?: unknown } | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.code === 'ECONNABORTED') return 'Request timed out. Please try again.';
    if (!error.response) return 'Cannot reach backend server. Please ensure the Django server is running.';
    return `Server error (${error.response.status})`;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
