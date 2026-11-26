import { BannerTemplate } from '../types';
import { apiClient, mockDelay } from './api';

// Blank array - ready for workshop owner to upload designs dynamically via Admin Panel
export const MOCK_BANNER_TEMPLATES: BannerTemplate[] = [];

export const templatesService = {
  async getTemplates(): Promise<BannerTemplate[]> {
    try {
      const response = await apiClient.get('/templates');
      if (response.data?.templates && Array.isArray(response.data.templates)) {
        return response.data.templates.map((t: any) => ({
          ...t,
          id: t._id?.toString() || t.id,
          image: t.image || t.thumbnail || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80',
          thumbnail: t.thumbnail || t.image || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'
        }));
      }
    } catch {
      // Fallback to local
    }
    return mockDelay(MOCK_BANNER_TEMPLATES, 150);
  },
  async getFeaturedTemplates(): Promise<BannerTemplate[]> {
    try {
      const response = await apiClient.get('/templates');
      if (response.data?.templates && Array.isArray(response.data.templates)) {
        const all = response.data.templates
          .filter((t: any) => t.isActive !== false)
          .map((t: any) => ({
            ...t,
            id: t._id?.toString() || t.id,
            image: t.image || t.thumbnail || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80',
            thumbnail: t.thumbnail || t.image || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'
          }));
        const popular = all.filter((t: any) => t.isPopular);
        return popular.length > 0 ? popular : all;
      }
    } catch {
      // Fallback
    }
    return mockDelay(MOCK_BANNER_TEMPLATES.filter(t => t.isPopular), 150);
  },
  async getTemplatesByCategory(category: string): Promise<BannerTemplate[]> {
    if (!category || category === 'all') {
      return this.getTemplates();
    }
    try {
      const response = await apiClient.get(`/templates?category=${encodeURIComponent(category)}`);
      if (response.data?.templates && Array.isArray(response.data.templates)) {
        return response.data.templates.map((t: any) => ({
          ...t,
          id: t._id?.toString() || t.id,
          image: t.image || t.thumbnail || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80',
          thumbnail: t.thumbnail || t.image || 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'
        }));
      }
    } catch {
      // Fallback
    }
    return mockDelay(MOCK_BANNER_TEMPLATES.filter(t => t.category === category), 150);
  },
  async getTemplateBySlug(slug: string): Promise<BannerTemplate | undefined> {
    try {
      const response = await apiClient.get(`/templates/${encodeURIComponent(slug)}`);
      if (response.data?.template) {
        const t = response.data.template;
        return {
          ...t,
          id: t._id?.toString() || t.id
        };
      }
    } catch {
      // Fallback
    }
    return mockDelay(MOCK_BANNER_TEMPLATES.find(t => t.slug === slug || t.id === slug), 150);
  }
};
