import { create } from 'zustand';
import Swal from 'sweetalert2';
import { Order, OrderStatus, PaymentStatus } from '../types';
import { adminApiClient } from '../services/api';

// Purge any heavy localStorage blobs that caused QuotaExceededError
try {
  localStorage.removeItem('kushinagar_admin_orders');
  localStorage.removeItem('kushinagar_admin_templates');
  localStorage.removeItem('kushinagar_admin_gallery');
} catch {}

interface AdminOrdersState {
  orders: Order[];
  isLoading: boolean;
  searchQuery: string;
  selectedStatus: string;
  selectedPriority: string;
  setSearchQuery: (query: string) => void;
  setSelectedStatus: (status: string) => void;
  setSelectedPriority: (priority: string) => void;
  fetchOrdersFromBackend: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updatePaymentStatus: (orderId: string, status: PaymentStatus) => Promise<void>;
  assignOperator: (orderId: string, operator: string) => Promise<void>;
  updateOrderNotes: (orderId: string, notes: string) => Promise<void>;
  addOrder: (order: Order) => void;
  deleteOrder: (orderId: string) => Promise<void>;
  resetToDefault: () => void;
}

export const useAdminOrdersStore = create<AdminOrdersState>((set) => ({
  orders: [],
  isLoading: false,
  searchQuery: '',
  selectedStatus: 'all',
  selectedPriority: 'all',
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedStatus: (status) => set({ selectedStatus: status }),
  setSelectedPriority: (priority) => set({ selectedPriority: priority }),
  fetchOrdersFromBackend: async () => {
    set({ isLoading: true });
    try {
      const res = await adminApiClient.get('/orders');
      if (res.data?.orders && Array.isArray(res.data.orders)) {
        const mapped: Order[] = res.data.orders.map((o: any) => ({
          ...o,
          id: o._id?.toString() || o.id,
          priority: o.priority || 'normal',
          orderStatus: o.orderStatus || 'placed',
          paymentStatus: o.paymentStatus || 'pending'
        }));
        set({ orders: mapped, isLoading: false });
      } else {
        set({ orders: [], isLoading: false });
      }
    } catch (err) {
      console.error('[Admin Orders] Failed to fetch orders from backend:', err);
      set({ isLoading: false });
    }
  },
  updateOrderStatus: async (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, orderStatus: status } : o
      )
    }));
    try {
      await adminApiClient.patch(`/orders/${orderId}/status`, { status });
      Swal.fire({
        icon: 'success',
        title: 'Status Updated',
        text: `Order status set to "${status.toUpperCase()}"`,
        timer: 1400,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
      });
    } catch (err) {
      console.warn('[Admin Orders] Update status error:', err);
    }
  },
  updatePaymentStatus: async (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: status } : o
      )
    }));
    try {
      await adminApiClient.patch(`/orders/${orderId}/payment`, { status });
      Swal.fire({
        icon: 'success',
        title: 'Payment Updated',
        text: `Payment set to "${status.toUpperCase()}"`,
        timer: 1400,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
      });
    } catch (err) {
      console.warn('[Admin Orders] Update payment error:', err);
    }
  },
  assignOperator: async (orderId, operator) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, assignedOperator: operator } : o
      )
    }));
    try {
      await adminApiClient.patch(`/orders/${orderId}/operator`, { operator });
      Swal.fire({
        icon: 'success',
        title: 'Operator Assigned',
        text: `Assigned to ${operator}`,
        timer: 1400,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
      });
    } catch (err) {
      console.warn('[Admin Orders] Assign operator error:', err);
    }
  },
  updateOrderNotes: async (orderId, notes) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, notes } : o
      )
    }));
    try {
      await adminApiClient.patch(`/orders/${orderId}/notes`, { notes });
    } catch (err) {
      console.warn('[Admin Orders] Update notes error:', err);
    }
  },
  addOrder: (order) => {
    set((state) => ({
      orders: [order, ...state.orders]
    }));
  },
  deleteOrder: async (orderId) => {
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== orderId)
    }));
    try {
      await adminApiClient.delete(`/orders/${orderId}`);
    } catch (err) {
      console.warn('[Admin Orders] Delete order error:', err);
    }
  },
  resetToDefault: () => set({ orders: [] })
}));
