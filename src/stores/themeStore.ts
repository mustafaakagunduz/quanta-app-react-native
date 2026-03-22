import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

const STORAGE_KEY = '@quanta_theme';

type ThemeMode = 'dark' | 'light' | 'system';

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  loadFromStorage: () => Promise<void>;
}

function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === 'system') {
    return Appearance.getColorScheme() === 'dark';
  }
  return mode === 'dark';
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: 'dark',
  isDark: true,

  setMode: (mode) => {
    const isDark = resolveIsDark(mode);
    set({ mode, isDark });
    AsyncStorage.setItem(STORAGE_KEY, mode).catch(() => null);
  },

  loadFromStorage: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const mode = (saved as ThemeMode) ?? 'dark';
      set({ mode, isDark: resolveIsDark(mode) });
    } catch {
      set({ mode: 'dark', isDark: true });
    }
  },
}));
