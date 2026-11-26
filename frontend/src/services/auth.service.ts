import { CustomerUser, ShippingAddress } from '../types';
import { apiClient } from './api';

const USER_STORAGE_KEY = 'kushinagar_customer_user_v2';
const TOKEN_STORAGE_KEY = 'kushinagar_auth_token_v2';

// Purge any stale mock storage from previous session
try {
  localStorage.removeItem('kushinagar_customer_user_v1');
  localStorage.removeItem('kushinagar_auth_token');
} catch {}

export const authService = {
  getCurrentUser(): CustomerUser | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      // Invalidate if it contains the legacy hardcoded mock ID
      if (parsed?.id === 'usr-kushinagar-01') {
        localStorage.removeItem(USER_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  async login(emailOrPhone: string, password?: string): Promise<CustomerUser> {
    try {
      const res = await apiClient.post('/auth/customer/login', {
        emailOrPhone: emailOrPhone.trim(),
        password
      });

      if (res.data?.success && res.data?.user) {
        const u = res.data.user;
        const user: CustomerUser = {
          id: u.id || u._id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          businessName: u.businessName,
          gstin: u.gstin,
          avatar: u.avatar,
          savedAddresses: u.savedAddresses || []
        };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        if (res.data.token) {
          localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
        }
        return user;
      }
      throw new Error(res.data?.message || 'Login failed');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please check backend connection.';
      throw new Error(msg);
    }
  },

  async register(name: string, email: string, phone: string, password?: string): Promise<CustomerUser> {
    try {
      const res = await apiClient.post('/auth/customer/register', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password
      });

      if (res.data?.success && res.data?.user) {
        const u = res.data.user;
        const user: CustomerUser = {
          id: u.id || u._id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          businessName: u.businessName,
          gstin: u.gstin,
          savedAddresses: u.savedAddresses || []
        };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        if (res.data.token) {
          localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
        }
        return user;
      }
      throw new Error(res.data?.message || 'Registration failed');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      throw new Error(msg);
    }
  },

  async updateProfile(updates: Partial<CustomerUser>): Promise<CustomerUser> {
    const current = authService.getCurrentUser();
    if (!current) throw new Error('No user is currently logged in');
    const updated = { ...current, ...updates };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  async addAddress(address: ShippingAddress): Promise<ShippingAddress[]> {
    const current = authService.getCurrentUser();
    if (!current) throw new Error('No user is currently logged in');
    const updatedAddresses = [...(current.savedAddresses || []), address];
    current.savedAddresses = updatedAddresses;
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(current));
    return updatedAddresses;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};
