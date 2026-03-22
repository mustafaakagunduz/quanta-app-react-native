import { useThemeStore } from '@/stores/themeStore';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';

export function useTheme() {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  return {
    isDark,
    colors,
    typography: Typography,
    spacing: Spacing,
    radius: Radius,
  };
}
