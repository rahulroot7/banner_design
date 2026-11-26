import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const adminApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

adminApiClient.interceptors.request.use((config) => {
  try {
    const rawAuth =
      localStorage.getItem('kushinagar_admin_auth_v2') ||
      localStorage.getItem('kushinagar_admin_auth');
    if (rawAuth) {
      const parsed = JSON.parse(rawAuth);
      const token = parsed?.state?.user?.token;
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch (e) {
    console.warn('Failed to parse admin token', e);
  }
  return config;
});
