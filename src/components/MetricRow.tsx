import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface MetricRowProps {
  label: string;
  value: string;
  hint?: string;
  highlight?: 'positive' | 'negative' | 'neutral';
  isLast?: boolean;
}

export function MetricRow({ label, value, hint, highlight, isLast }: MetricRowProps) {
  const { colors, typography } = useTheme();

  const valueColor =
    highlight === 'positive'
      ? colors.positive
      : highlight === 'negative'
      ? colors.negative
      : colors.text;

  return (
    <View
      style={[
        styles.container,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider },
      ]}
    >
      <View style={styles.left}>
        <Text style={[styles.label, { color: colors.textSecondary, fontSize: typography.sm }]}>
          {label}
        </Text>
        {hint && (
          <Text style={[styles.hint, { color: colors.textMuted, fontSize: typography.xs }]}>
            {hint}
          </Text>
        )}
      </View>
      <Text style={[styles.value, { color: valueColor, fontSize: typography.sm }]}>
        {value}
      </Text>
    </View>
  );
}

export function MetricSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors, typography, spacing } = useTheme();

  return (
    <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontSize: typography.xs }]}>
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
  },
  left: {
    flex: 1,
    marginRight: 16,
  },
  label: {
    fontWeight: '400',
  },
  hint: {
    marginTop: 1,
  },
  value: {
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
});
