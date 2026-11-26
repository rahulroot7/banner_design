import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT auth token when backend is connected
apiClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('kushinagar_auth_token_v2') ||
      localStorage.getItem('kushinagar_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Graceful error logging
    console.warn('[API Client Notice]', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Utility to simulate realistic network latency for mock frontend services
 */
export const mockDelay = <T>(data: T, delayMs: number = 300): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), delayMs));
};
