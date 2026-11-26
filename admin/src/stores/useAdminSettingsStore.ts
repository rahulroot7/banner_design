import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ShopSettings } from '../types';
import { DEFAULT_SHOP_SETTINGS } from '../utils/config';
import { adminApiClient } from '../services/api';

interface AdminSettingsState {
  settings: ShopSettings;
  fetchSettingsFromBackend: () => Promise<void>;
  updateSettings: (newSettings: Partial<ShopSettings>) => void;
  updatePricing: (pricing: Partial<ShopSettings['pricing']>) => void;
  resetToDefault: () => void;
}

export const useAdminSettingsStore = create<AdminSettingsState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SHOP_SETTINGS,
      fetchSettingsFromBackend: async () => {
        try {
          const res = await adminApiClient.get('/settings');
          if (res.data?.settings) {
            set({ settings: res.data.settings });
          }
        } catch {
          // Keep local fallback
        }
      },
      updateSettings: (newSettings) => {
        const merged = { ...get().settings, ...newSettings };
        set({ settings: merged });
        adminApiClient.put('/settings', merged).catch(() => {});
      },
      updatePricing: (newPricing) => {
        const merged = {
          ...get().settings,
          pricing: { ...get().settings.pricing, ...newPricing }
        };
        set({ settings: merged });
        adminApiClient.put('/settings', merged).catch(() => {});
      },
      resetToDefault: () => set({ settings: DEFAULT_SHOP_SETTINGS })
    }),
    {
      name: 'kushinagar_admin_settings'
    }
  )
);
