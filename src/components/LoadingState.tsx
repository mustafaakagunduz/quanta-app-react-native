import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Yükleniyor...' }: LoadingStateProps) {
  const { colors, typography } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.textSecondary, fontSize: typography.sm }]}>
        {message}
      </Text>
    </View>
  );
}

// Liste içi inline loading (skeleton benzeri)
export function InlineLoading() {
  const { colors } = useTheme();
  return (
    <View style={styles.inline}>
      <ActivityIndicator size="small" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  text: {
    fontWeight: '400',
  },
  inline: {
    padding: 20,
    alignItems: 'center',
  },
});
