import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EventType } from '@domain/entities/Animal';
import { LocalStoragePrefsAdapter } from '@infrastructure/storage/LocalStoragePrefsAdapter';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'info' | 'error';
}

interface QuickPrefill {
  animalId: string;
  eventType: EventType;
}

interface AppState {
  activeFarmId: string | null;
  fieldMode: boolean;
  milkPriceUsd: number;
  baseFeedCostUsd: number;
  toasts: ToastItem[];
  quickPrefill: QuickPrefill | null;
  setActiveFarmId: (farmId: string | null) => void;
  toggleFieldMode: () => void;
  setMilkPriceUsd: (price: number) => void;
  setBaseFeedCostUsd: (cost: number) => void;
  addToast: (message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;
  setQuickPrefill: (prefill: QuickPrefill | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeFarmId: null,
      fieldMode: false,
      milkPriceUsd: LocalStoragePrefsAdapter.getNumber('hatosync_milk_price', 0.52),
      baseFeedCostUsd: LocalStoragePrefsAdapter.getNumber('hatosync_base_feed', 6.4),
      toasts: [],
      quickPrefill: null,
      setActiveFarmId: (farmId) => set({ activeFarmId: farmId }),
      toggleFieldMode: () => set((state) => ({ fieldMode: !state.fieldMode })),
      setMilkPriceUsd: (price) => {
        LocalStoragePrefsAdapter.setNumber('hatosync_milk_price', price);
        set({ milkPriceUsd: price });
      },
      setBaseFeedCostUsd: (cost) => {
        LocalStoragePrefsAdapter.setNumber('hatosync_base_feed', cost);
        set({ baseFeedCostUsd: cost });
      },
      addToast: (message, type = 'success') => {
        const id = 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
        set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
        setTimeout(() => {
          set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
        }, 3500);
      },
      removeToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
      setQuickPrefill: (quickPrefill) => set({ quickPrefill })
    }),
    {
      name: 'hatosync-prod-prefs-v2',
      partialize: (state) => ({
        activeFarmId: state.activeFarmId,
        fieldMode: state.fieldMode,
        milkPriceUsd: state.milkPriceUsd,
        baseFeedCostUsd: state.baseFeedCostUsd
      })
    }
  )
);
