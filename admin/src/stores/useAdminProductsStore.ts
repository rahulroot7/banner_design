import { create } from 'zustand';
import { Product } from '../types';
import { adminApiClient } from '../services/api';

interface AdminProductsState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  createProduct: (data: Partial<Product>) => Promise<Product>;
  updateProduct: (id: string, updated: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateMaterialRate: (productId: string, materialId: string, newRate: number) => Promise<void>;
  updateFinishingRate: (productId: string, finishingId: string, newRate: number) => Promise<void>;
  toggleProductActive: (id: string) => Promise<void>;
}

export const useAdminProductsStore = create<AdminProductsState>((set, get) => ({
  products: [],
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await adminApiClient.get('/products?includeInactive=true');
      if (res.data?.products && Array.isArray(res.data.products)) {
        const mapped = res.data.products.map((p: any) => ({
          ...p,
          id: p._id || p.id
        }));
        set({ products: mapped, isLoading: false });
        return;
      }
      set({ products: [], isLoading: false });
    } catch (e: any) {
      console.warn('Failed to fetch admin products:', e);
      set({ isLoading: false, error: e.message || 'Failed to fetch products' });
    }
  },

  createProduct: async (data: Partial<Product>) => {
    set({ isLoading: true, error: null });
    try {
      const res = await adminApiClient.post('/products', data);
      if (res.data?.product) {
        const newProd = {
          ...res.data.product,
          id: res.data.product._id || res.data.product.id
        };
        set((state) => ({ products: [newProd, ...state.products], isLoading: false }));
        return newProd;
      }
      throw new Error(res.data?.message || 'Failed to create product');
    } catch (e: any) {
      set({ isLoading: false, error: e.message });
      throw e;
    }
  },

  updateProduct: async (id: string, updated: Partial<Product>) => {
    try {
      const res = await adminApiClient.put(`/products/${id}`, updated);
      if (res.data?.product) {
        const prod = {
          ...res.data.product,
          id: res.data.product._id || res.data.product.id
        };
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? prod : p))
        }));
      }
    } catch (e: any) {
      console.error('Failed to update product:', e);
      throw e;
    }
  },

  deleteProduct: async (id: string) => {
    try {
      await adminApiClient.delete(`/products/${id}`);
      set((state) => ({
        products: state.products.filter((p) => p.id !== id)
      }));
    } catch (e: any) {
      console.error('Failed to delete product:', e);
      throw e;
    }
  },

  updateMaterialRate: async (productId: string, materialId: string, newRate: number) => {
    const prod = get().products.find((p) => p.id === productId);
    if (!prod) return;
    const updatedMaterials = prod.materialOptions.map((m) =>
      m.id === materialId ? { ...m, pricePerSqFt: newRate } : m
    );
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, materialOptions: updatedMaterials } : p
      )
    }));
    try {
      await adminApiClient.patch(`/products/${productId}/rates`, {
        materialOptions: updatedMaterials,
        finishingOptions: prod.finishingOptions,
        startingPrice: updatedMaterials[0]?.pricePerSqFt || prod.startingPrice
      });
    } catch (e) {
      console.error('Failed to sync rates to server:', e);
    }
  },

  updateFinishingRate: async (productId: string, finishingId: string, newRate: number) => {
    const prod = get().products.find((p) => p.id === productId);
    if (!prod) return;
    const updatedFinishings = prod.finishingOptions.map((f) =>
      f.id === finishingId ? { ...f, pricePerUnit: newRate } : f
    );
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, finishingOptions: updatedFinishings } : p
      )
    }));
    try {
      await adminApiClient.patch(`/products/${productId}/rates`, {
        materialOptions: prod.materialOptions,
        finishingOptions: updatedFinishings,
        startingPrice: prod.startingPrice
      });
    } catch (e) {
      console.error('Failed to sync finishing rates:', e);
    }
  },

  toggleProductActive: async (id: string) => {
    const prod = get().products.find((p) => p.id === id);
    if (!prod) return;
    const newStatus = !(prod.isActive !== false);
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...p, isActive: newStatus } : p
      )
    }));
    try {
      await adminApiClient.put(`/products/${id}`, { isActive: newStatus });
    } catch (e) {
      console.error('Failed to toggle product status:', e);
    }
  }
}));
