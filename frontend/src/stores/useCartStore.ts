import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '../types';
import { BUSINESS_CONFIG } from '../utils/config';

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id' | 'createdAt'>) => string;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  getGstAmount: () => number;
  getShippingFee: () => number;
  getGrandTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (itemData) => {
        const id = `cart-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const newItem: CartItem = {
          ...itemData,
          id,
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          items: [newItem, ...state.items]
        }));
        return id;
      },

      removeItem: (id: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id)
        }));
      },

      updateQuantity: (id: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        set((state) => ({
          items: state.items.map((item) => {
            if (item.id === id) {
              const unitPrice = item.unitPrice;
              return {
                ...item,
                quantity,
                totalPrice: Math.round(unitPrice * quantity)
              };
            }
            return item;
          })
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.totalPrice, 0);
      },

      getGstAmount: () => {
        const subtotal = get().getSubtotal();
        const gstRate = BUSINESS_CONFIG.pricingRates.gstRatePercent;
        return Math.round((subtotal * gstRate) / 100);
      },

      getShippingFee: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return 0;
        if (subtotal >= BUSINESS_CONFIG.pricingRates.freeShippingThreshold) return 0;
        return BUSINESS_CONFIG.pricingRates.standardShippingFee;
      },

      getGrandTotal: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return 0;
        const gst = get().getGstAmount();
        const shipping = get().getShippingFee();
        return subtotal + gst + shipping;
      }
    }),
    {
      name: 'kushinagar_cart_store_v1',
      storage: {
        getItem: (name) => {
          try {
            const str = localStorage.getItem(name);
            return str ? JSON.parse(str) : null;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            localStorage.setItem(name, JSON.stringify(value));
          } catch (e) {
            console.warn('[Cart Storage] LocalStorage quota exceeded, keeping in-memory cart active without crashing.');
          }
        },
        removeItem: (name) => {
          try {
            localStorage.removeItem(name);
          } catch {}
        }
      }
    }
  )
);
