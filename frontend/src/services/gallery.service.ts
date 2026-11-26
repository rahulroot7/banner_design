import { GalleryItem } from '../types';
import { apiClient, mockDelay } from './api';

// Blank array - ready for workshop owner to upload real flex works & AI banners via Admin Panel
export const MOCK_GALLERY_ITEMS: GalleryItem[] = [];

export const galleryService = {
  async getGalleryItems(): Promise<GalleryItem[]> {
    try {
      const response = await apiClient.get('/gallery');
      if (response.data?.gallery && Array.isArray(response.data.gallery)) {
        return response.data.gallery.map((g: any) => ({
          ...g,
          id: g._id?.toString() || g.id
        }));
      }
    } catch {
      // Fallback
    }
    return mockDelay(MOCK_GALLERY_ITEMS, 150);
  },
  async getGalleryItemsByCategory(category: string): Promise<GalleryItem[]> {
    if (!category || category === 'all') {
      return this.getGalleryItems();
    }
    try {
      const response = await apiClient.get(`/gallery?category=${encodeURIComponent(category)}`);
      if (response.data?.gallery && Array.isArray(response.data.gallery)) {
        return response.data.gallery.map((g: any) => ({
          ...g,
          id: g._id?.toString() || g.id
        }));
      }
    } catch {
      // Fallback
    }
    return mockDelay(MOCK_GALLERY_ITEMS.filter(item => item.category === category), 150);
  }
};
