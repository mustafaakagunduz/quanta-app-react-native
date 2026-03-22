import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { StockQuote } from '@/types/stock';
import { formatPrice, formatPercentDirect } from '@/utils/formatters';

interface StockCardProps {
  ticker: string;
  name: string;
  sector?: string;
  quote?: StockQuote | null;
  isLoading?: boolean;
  onPress: () => void;
}

export function StockCard({ ticker, name, sector, quote, isLoading, onPress }: StockCardProps) {
  const { colors, typography, spacing, radius } = useTheme();

  const changePercent = quote?.changePercent ?? null;
  const isPositive = changePercent !== null && changePercent > 0;
  const isNegative = changePercent !== null && changePercent < 0;

  const changeColor = isPositive
    ? colors.positive
    : isNegative
    ? colors.negative
    : colors.textSecondary;

  const changeBg = isPositive
    ? colors.positiveBackground
    : isNegative
    ? colors.negativeBackground
    : 'transparent';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.container, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
    >
      {/* Sol taraf */}
      <View style={styles.left}>
        <View style={[styles.tickerBadge, { backgroundColor: colors.primaryMuted }]}>
          <Text style={[styles.tickerText, { color: colors.primary, fontSize: typography.sm }]}>
            {ticker}
          </Text>
        </View>
        <Text
          style={[styles.name, { color: colors.text, fontSize: typography.sm }]}
          numberOfLines={1}
        >
          {name}
        </Text>
        {sector && (
          <Text style={[styles.sector, { color: colors.textMuted, fontSize: typography.xs }]}>
            {sector}
          </Text>
        )}
      </View>

      {/* Sağ taraf */}
      <View style={styles.right}>
        {isLoading ? (
          <View style={[styles.skeleton, { backgroundColor: colors.skeleton }]} />
        ) : (
          <>
            <Text style={[styles.price, { color: colors.text, fontSize: typography.base }]}>
              {formatPrice(quote?.price ?? null, quote?.currency === 'TRY' ? 'TL' : (quote?.currency ?? 'TL'))}
            </Text>
            <View style={[styles.changeBadge, { backgroundColor: changeBg }]}>
              <Text style={[styles.change, { color: changeColor, fontSize: typography.xs }]}>
                {changePercent !== null
                  ? formatPercentDirect(changePercent)
                  : '—'}
              </Text>
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  left: {
    flex: 1,
    marginRight: 12,
    gap: 3,
  },
  tickerBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 2,
  },
  tickerText: {
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  name: {
    fontWeight: '400',
  },
  sector: {
    fontWeight: '400',
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
    minWidth: 80,
  },
  price: {
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  changeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  change: {
    fontWeight: '500',
  },
  skeleton: {
    width: 72,
    height: 36,
    borderRadius: 6,
  },
});
