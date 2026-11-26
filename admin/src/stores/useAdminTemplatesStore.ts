import { create } from 'zustand';
import { BannerTemplate, TemplateCategory } from '../types';
import { INITIAL_TEMPLATES } from '../services/mockData';
import { adminApiClient } from '../services/api';

try {
  localStorage.removeItem('kushinagar_admin_templates');
} catch {}

interface AdminTemplatesState {
  templates: BannerTemplate[];
  selectedCategory: string;
  searchQuery: string;
  setSelectedCategory: (cat: string) => void;
  setSearchQuery: (q: string) => void;
  fetchTemplatesFromBackend: () => Promise<void>;
  addTemplate: (tmpl: Omit<BannerTemplate, 'id' | 'createdAt'>) => BannerTemplate;
  updateTemplate: (id: string, tmpl: Partial<BannerTemplate>) => void;
  deleteTemplate: (id: string) => void;
  togglePopular: (id: string) => void;
  toggleActive: (id: string) => void;
  resetToDefault: () => void;
}

export const useAdminTemplatesStore = create<AdminTemplatesState>((set) => ({
  templates: [],
  selectedCategory: 'all',
  searchQuery: '',
  setSelectedCategory: (cat) => set({ selectedCategory: cat }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  fetchTemplatesFromBackend: async () => {
    try {
      const res = await adminApiClient.get('/templates?all=true');
      if (res.data?.templates && Array.isArray(res.data.templates)) {
        const mapped = res.data.templates.map((t: any) => ({
          ...t,
          id: t._id?.toString() || t.id
        }));
        set({ templates: mapped });
      }
    } catch {
      // Keep local fallback
    }
  },
  addTemplate: (data) => {
    const newTemplate: BannerTemplate = {
      ...data,
      id: `tmpl-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isActive: data.isActive !== undefined ? data.isActive : true
    };
    set((state) => ({
      templates: [newTemplate, ...state.templates]
    }));
    adminApiClient.post('/templates', newTemplate).then((res) => {
      if (res.data?.template) {
        const serverTemplate = {
          ...res.data.template,
          id: res.data.template._id?.toString() || res.data.template.id
        };
        set((state) => ({
          templates: state.templates.map((t) => t.id === newTemplate.id ? serverTemplate : t)
        }));
      }
    }).catch(() => {});
    return newTemplate;
  },
  updateTemplate: (id, updated) => {
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, ...updated } : t
      )
    }));
    adminApiClient.put(`/templates/${id}`, updated).catch(() => {});
  },
  deleteTemplate: (id) => {
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id)
    }));
    adminApiClient.delete(`/templates/${id}`).catch(() => {});
  },
  togglePopular: (id) => {
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, isPopular: !t.isPopular } : t
      )
    }));
  },
  toggleActive: (id) => {
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, isActive: !t.isActive } : t
      )
    }));
    adminApiClient.patch(`/templates/${id}/toggle-active`, {}).catch(() => {});
  },
  resetToDefault: () => set({ templates: [] })
}));
