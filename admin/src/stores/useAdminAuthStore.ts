import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AdminUser } from '../types';
import { adminApiClient } from '../services/api';

// Purge any stale legacy mock admin auth from earlier browser visits
try {
  const legacy = localStorage.getItem('kushinagar_admin_auth');
  if (legacy) {
    localStorage.removeItem('kushinagar_admin_auth');
  }
} catch {}

interface AdminAuthState {
  user: AdminUser | null;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updated: Partial<AdminUser>) => void;
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      // Clean: not logged in by default!
      user: null,
      isAuthenticated: false,

      login: async (email: string, pass: string) => {
        try {
          const res = await adminApiClient.post('/auth/login', {
            email: email.trim(),
            password: pass
          });

          if (res.data?.success && res.data?.user) {
            const userWithToken: AdminUser = {
              ...res.data.user,
              token: res.data.token
            };
            set({ user: userWithToken, isAuthenticated: true });
            return { success: true };
          }

          return {
            success: false,
            error: res.data?.message || 'Authentication failed'
          };
        } catch (err: any) {
          const msg =
            err?.response?.data?.message ||
            'Could not connect to backend server. Make sure MongoDB and backend (port 5000) are running.';
          return { success: false, error: msg };
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
        try {
          localStorage.removeItem('kushinagar_admin_auth_v2');
          localStorage.removeItem('kushinagar_admin_auth');
        } catch (e) {
          console.warn('Failed to clear admin auth storage', e);
        }
      },

      updateProfile: (updated) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updated } : null
        }));
      }
    }),
    {
      name: 'kushinagar_admin_auth_v2'
    }
  )
);
