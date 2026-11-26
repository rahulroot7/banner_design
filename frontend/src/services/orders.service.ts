import { Order, CartItem, ShippingAddress } from '../types';
import { apiClient, mockDelay } from './api';

// Purge any huge localStorage cache from earlier mock phases to free up browser storage
try {
  localStorage.removeItem('kushinagar_customer_orders_v1');
  localStorage.removeItem('kushinagar_orders_backup');
} catch {}

export const ordersService = {
  async getCustomerOrders(customerId?: string, email?: string, phone?: string): Promise<Order[]> {
    try {
      const params = new URLSearchParams();
      if (customerId) params.set('customerId', customerId);
      if (email) params.set('email', email);
      if (phone) params.set('phone', phone);
      const queryStr = params.toString();
      const url = queryStr ? `/orders/my-orders?${queryStr}` : '/orders/my-orders';
      const response = await apiClient.get(url);
      if (response.data?.orders && Array.isArray(response.data.orders)) {
        const mapped = response.data.orders.map((o: any) => ({
          ...o,
          id: o._id || o.id
        }));
        return mapped;
      }
    } catch (e) {
      console.warn('[Orders Service] Failed to load orders from backend', e);
    }
    return [];
  },

  async getOrderById(orderId: string): Promise<Order | undefined> {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      if (response.data?.order) {
        const o = response.data.order;
        return {
          ...o,
          id: o._id || o.id
        };
      }
    } catch {
      // Not found
    }
    return undefined;
  },

  async createOrder(orderData: {
    customer: { name: string; email: string; phone: string };
    items: CartItem[];
    shippingAddress: ShippingAddress;
    subtotal: number;
    gstAmount: number;
    shippingFee: number;
    discount: number;
    grandTotal: number;
    paymentMethod: 'cod' | 'upi_qr' | 'netbanking' | 'pay_at_store';
    notes?: string;
  }): Promise<Order> {
    const randomFiveDigits = Math.floor(10000 + Math.random() * 90000);
    const fallbackOrderNumber = `KSH-FLX-${randomFiveDigits}`;
    const fallbackId = `ord-${randomFiveDigits}`;

    const newOrder: Order = {
      id: fallbackId,
      orderNumber: fallbackOrderNumber,
      createdAt: new Date().toISOString(),
      customer: orderData.customer,
      items: orderData.items,
      shippingAddress: orderData.shippingAddress,
      subtotal: orderData.subtotal,
      gstAmount: orderData.gstAmount,
      shippingFee: orderData.shippingFee,
      discount: orderData.discount,
      grandTotal: orderData.grandTotal,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: orderData.paymentMethod === 'cod' || orderData.paymentMethod === 'pay_at_store' ? 'pending' : 'paid',
      orderStatus: 'placed',
      estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: orderData.notes
    };

    // Save directly to MongoDB backend without storing large image blobs into localStorage
    try {
      const res = await apiClient.post('/orders', newOrder);
      if (res.data?.order) {
        const o = res.data.order;
        const savedOrder: Order = {
          ...o,
          id: o._id || o.id
        };
        return savedOrder;
      }
      throw new Error(res.data?.message || 'Failed to place order');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Order creation failed.';
      console.error('[Orders Service Error]:', msg);
      throw new Error(msg);
    }
  }
};
