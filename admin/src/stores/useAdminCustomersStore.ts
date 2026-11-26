import { create } from 'zustand';
import { Customer } from '../types';
import { adminApiClient } from '../services/api';

// Purge any stale localStorage
try {
  localStorage.removeItem('kushinagar_admin_customers');
} catch {}

interface AdminCustomersState {
  customers: Customer[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  fetchCustomersFromBackend: () => Promise<void>;
  toggleCustomerStatus: (id: string) => Promise<void>;
  updateCustomerNotes: (id: string, notes: string) => void;
  resetToDefault: () => void;
}

export const useAdminCustomersStore = create<AdminCustomersState>((set) => ({
  customers: [],
  isLoading: false,
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  fetchCustomersFromBackend: async () => {
    set({ isLoading: true });
    try {
      const res = await adminApiClient.get('/customers');
      if (res.data?.customers && Array.isArray(res.data.customers)) {
        const mapped: Customer[] = res.data.customers.map((c: any) => ({
          id: c._id?.toString() || c.id,
          name: c.name || 'Unnamed Customer',
          email: c.email || '',
          phone: c.phone || '',
          avatar: c.avatar,
          businessName: c.businessName || '',
          gstin: c.gstin || '',
          totalOrders: typeof c.totalOrders === 'number' ? c.totalOrders : 0,
          totalSpent: typeof c.totalSpent === 'number' ? c.totalSpent : 0,
          savedAddresses: Array.isArray(c.savedAddresses) ? c.savedAddresses : [],
          registeredAt: c.registeredAt || c.createdAt || new Date().toISOString(),
          status: c.status === 'blocked' ? 'blocked' : 'active'
        }));
        set({ customers: mapped, isLoading: false });
      } else {
        set({ customers: [], isLoading: false });
      }
    } catch (err) {
      console.error('[Admin Customers] Failed to fetch customers:', err);
      set({ isLoading: false });
    }
  },
  toggleCustomerStatus: async (id: string) => {
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'active' ? 'blocked' : 'active' }
          : c
      )
    }));
    try {
      await adminApiClient.patch(`/customers/${id}/toggle-status`);
    } catch (err) {
      console.warn('[Admin Customers] Toggle status error:', err);
    }
  },
  updateCustomerNotes: (_id, _notes) => {
    // Customer note update
  },
  resetToDefault: () => set({ customers: [] })
}));
