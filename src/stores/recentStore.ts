import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@quanta_recent';
const MAX_RECENT = 10;

interface RecentState {
  recentTickers: string[];
  isLoaded: boolean;
  addRecent: (ticker: string) => void;
  clearRecent: () => void;
  loadFromStorage: () => Promise<void>;
}

export const useRecentStore = create<RecentState>((set, get) => ({
  recentTickers: [],
  isLoaded: false,

  addRecent: (ticker) => {
    const current = get().recentTickers.filter((t) => t !== ticker);
    const updated = [ticker, ...current].slice(0, MAX_RECENT);
    set({ recentTickers: updated });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => null);
  },

  clearRecent: () => {
    set({ recentTickers: [] });
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => null);
  },

  loadFromStorage: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        set({
          recentTickers: Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT) : [],
          isLoaded: true,
        });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },
}));
