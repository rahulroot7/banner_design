import { create } from 'zustand';
import { GalleryItem } from '../types';
import { INITIAL_GALLERY } from '../services/mockData';
import { adminApiClient } from '../services/api';

try {
  localStorage.removeItem('kushinagar_admin_gallery');
} catch {}

interface AdminGalleryState {
  galleryItems: GalleryItem[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  fetchGalleryFromBackend: () => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'createdAt'>) => GalleryItem;
  updateGalleryItem: (id: string, item: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;
  toggleFeatured: (id: string) => void;
  resetToDefault: () => void;
}

export const useAdminGalleryStore = create<AdminGalleryState>((set) => ({
  galleryItems: [],
  selectedCategory: 'all',
  setSelectedCategory: (cat) => set({ selectedCategory: cat }),
  fetchGalleryFromBackend: async () => {
    try {
      const res = await adminApiClient.get('/gallery');
      if (res.data?.gallery && Array.isArray(res.data.gallery)) {
        const mapped = res.data.gallery.map((g: any) => ({
          ...g,
          id: g._id?.toString() || g.id
        }));
        set({ galleryItems: mapped });
      }
    } catch {
      // Keep local fallback
    }
  },
  addGalleryItem: (data) => {
    const newItem: GalleryItem = {
      ...data,
      id: `gal-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    set((state) => ({
      galleryItems: [newItem, ...state.galleryItems]
    }));
    adminApiClient.post('/gallery', newItem).then((res) => {
      if (res.data?.item) {
        const serverItem = {
          ...res.data.item,
          id: res.data.item._id?.toString() || res.data.item.id
        };
        set((state) => ({
          galleryItems: state.galleryItems.map((g) => g.id === newItem.id ? serverItem : g)
        }));
      }
    }).catch(() => {});
    return newItem;
  },
  updateGalleryItem: (id, updated) => {
    set((state) => ({
      galleryItems: state.galleryItems.map((g) =>
        g.id === id ? { ...g, ...updated } : g
      )
    }));
    adminApiClient.put(`/gallery/${id}`, updated).catch(() => {});
  },
  deleteGalleryItem: (id) => {
    set((state) => ({
      galleryItems: state.galleryItems.filter((g) => g.id !== id)
    }));
    adminApiClient.delete(`/gallery/${id}`).catch(() => {});
  },
  toggleFeatured: (id) => {
    set((state) => ({
      galleryItems: state.galleryItems.map((g) =>
        g.id === id ? { ...g, featured: !g.featured } : g
      )
    }));
    adminApiClient.patch(`/gallery/${id}/toggle-featured`, {}).catch(() => {});
  },
  resetToDefault: () => set({ galleryItems: [] })
}));
