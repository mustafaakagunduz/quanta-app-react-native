import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@quanta_favorites';

interface FavoritesState {
  favorites: string[]; // ticker listesi
  isLoaded: boolean;
  addFavorite: (ticker: string) => void;
  removeFavorite: (ticker: string) => void;
  toggleFavorite: (ticker: string) => void;
  isFavorite: (ticker: string) => boolean;
  loadFromStorage: () => Promise<void>;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favorites: [],
  isLoaded: false,

  addFavorite: (ticker) => {
    const current = get().favorites;
    if (current.includes(ticker)) return;
    const updated = [...current, ticker];
    set({ favorites: updated });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => null);
  },

  removeFavorite: (ticker) => {
    const updated = get().favorites.filter((t) => t !== ticker);
    set({ favorites: updated });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => null);
  },

  toggleFavorite: (ticker) => {
    const { isFavorite, addFavorite, removeFavorite } = get();
    if (isFavorite(ticker)) {
      removeFavorite(ticker);
    } else {
      addFavorite(ticker);
    }
  },

  isFavorite: (ticker) => {
    return get().favorites.includes(ticker);
  },

  loadFromStorage: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        set({ favorites: Array.isArray(parsed) ? parsed : [], isLoaded: true });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },
}));
