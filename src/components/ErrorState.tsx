import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Veri yüklenemedi.',
  onRetry,
}: ErrorStateProps) {
  const { colors, typography } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text, fontSize: typography.md }]}>
        Bir hata oluştu
      </Text>
      <Text style={[styles.message, { color: colors.textSecondary, fontSize: typography.sm }]}>
        {message}
      </Text>
      {onRetry && (
        <TouchableOpacity
          style={[styles.button, { borderColor: colors.cardBorder }]}
          onPress={onRetry}
          activeOpacity={0.7}
        >
          <Text style={[styles.buttonText, { color: colors.text, fontSize: typography.sm }]}>
            Tekrar dene
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  title: {
    fontWeight: '600',
  },
  message: {
    textAlign: 'center',
    lineHeight: 20,
  },
  button: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
  },
  buttonText: {
    fontWeight: '500',
  },
});
