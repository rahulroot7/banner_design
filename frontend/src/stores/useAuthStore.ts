import { create } from 'zustand';
import { CustomerUser, ShippingAddress } from '../types';
import { authService } from '../services/auth.service';

interface AuthState {
  user: CustomerUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initAuth: () => void;
  login: (emailOrPhone: string) => Promise<void>;
  register: (name: string, email: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<CustomerUser>) => Promise<void>;
  addAddress: (address: ShippingAddress) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  initAuth: () => {
    const user = authService.getCurrentUser();
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    });
  },

  login: async (emailOrPhone: string) => {
    set({ isLoading: true });
    try {
      const user = await authService.login(emailOrPhone);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (e) {
      set({ isLoading: false });
      throw e;
    }
  },

  register: async (name: string, email: string, phone: string) => {
    set({ isLoading: true });
    try {
      const user = await authService.register(name, email, phone);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (e) {
      set({ isLoading: false });
      throw e;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    await authService.logout();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  updateProfile: async (updates) => {
    set({ isLoading: true });
    const user = await authService.updateProfile(updates);
    set({ user, isLoading: false });
  },

  addAddress: async (address) => {
    set({ isLoading: true });
    const updatedAddresses = await authService.addAddress(address);
    set((state) => ({
      user: state.user ? { ...state.user, savedAddresses: updatedAddresses } : null,
      isLoading: false,
    }));
  },
}));
