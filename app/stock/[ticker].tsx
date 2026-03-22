import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStockFinancials } from '@/hooks/useStockData';
import { useFavoritesStore } from '@/stores/favoritesStore';
import { useRecentStore } from '@/stores/recentStore';
import { MetricRow, MetricSection } from '@/components/MetricRow';
import { CommentaryCard } from '@/components/CommentaryCard';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import {
  formatPrice,
  formatPercentDirect,
  formatRatio,
  formatPercent,
  formatMarketCap,
  formatGrowth,
  getChangeColor,
} from '@/utils/formatters';

function getHighlight(
  value: number | null,
  goodHigh: boolean
): 'positive' | 'negative' | 'neutral' {
  if (value === null) return 'neutral';
  return goodHigh
    ? value > 0
      ? 'positive'
      : 'negative'
    : value > 0
    ? 'negative'
    : 'positive';
}

export default function StockDetailScreen() {
  const { ticker } = useLocalSearchParams<{ ticker: string }>();
  const { colors, typography, spacing } = useTheme();

  const { data: financials, isLoading, isError, error, refetch, isRefetching } =
    useStockFinancials(ticker);

  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const isFavorite = useFavoritesStore((s) => s.isFavorite(ticker));
  const addRecent = useRecentStore((s) => s.addRecent);

  useEffect(() => {
    if (ticker) {
      addRecent(ticker);
    }
  }, [ticker]);

  const changePercent = financials?.changePercent ?? null;
  const isPositive = changePercent !== null && changePercent > 0;
  const isNegative = changePercent !== null && changePercent < 0;
  const changeColor = isPositive
    ? colors.positive
    : isNegative
    ? colors.negative
    : colors.textSecondary;

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={[styles.backRow, { paddingHorizontal: spacing.base }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.backText, { color: colors.primary, fontSize: typography.base }]}>
              Geri
            </Text>
          </TouchableOpacity>
        </View>
        <LoadingState message="Finansal veriler yükleniyor..." />
      </SafeAreaView>
    );
  }

  if (isError || !financials) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={[styles.backRow, { paddingHorizontal: spacing.base }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.backText, { color: colors.primary, fontSize: typography.base }]}>
              Geri
            </Text>
          </TouchableOpacity>
        </View>
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : `${ticker} için veri bulunamadı. Yahoo Finance bu hisseyi desteklemeyebilir.`
          }
          onRetry={refetch}
        />
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingHorizontal: spacing.base }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      >
        {/* Navigasyon */}
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={[styles.backText, { color: colors.primary, fontSize: typography.base }]}>
              Geri
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleFavorite(ticker)} activeOpacity={0.7}>
            <Text
              style={[
                styles.favoriteText,
                {
                  color: isFavorite ? colors.primary : colors.textSecondary,
                  fontSize: typography.sm,
                },
              ]}
            >
              {isFavorite ? 'Favorilerden Cikar' : 'Favorilere Ekle'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Başlık */}
        <View style={styles.headerSection}>
          <View style={[styles.tickerBadge, { backgroundColor: colors.primaryMuted }]}>
            <Text style={[styles.tickerLabel, { color: colors.primary, fontSize: typography.sm }]}>
              {ticker}
            </Text>
          </View>
          <Text style={[styles.companyName, { color: colors.text, fontSize: typography.lg }]}>
            {financials.name}
          </Text>

          {/* Fiyat */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.text, fontSize: typography.xxl }]}>
              {formatPrice(
                financials.price,
                financials.currency === 'TRY' ? 'TL' : (financials.currency ?? 'TL')
              )}
            </Text>
            <View
              style={[
                styles.changePill,
                {
                  backgroundColor: isPositive
                    ? colors.positiveBackground
                    : isNegative
                    ? colors.negativeBackground
                    : 'transparent',
                },
              ]}
            >
              <Text style={[styles.changeText, { color: changeColor, fontSize: typography.sm }]}>
                {changePercent !== null ? formatPercentDirect(changePercent) : '—'}
              </Text>
            </View>
          </View>

          {/* 52 hafta bandı */}
          {financials.fiftyTwoWeekLow !== null && financials.fiftyTwoWeekHigh !== null && (
            <Text style={[styles.range52, { color: colors.textMuted, fontSize: typography.xs }]}>
              52H:{' '}
              {formatPrice(financials.fiftyTwoWeekLow, '')} — {formatPrice(financials.fiftyTwoWeekHigh, '')}
              {financials.currency === 'TRY' ? ' TL' : ` ${financials.currency}`}
            </Text>
          )}
        </View>

        {/* Değerleme */}
        <MetricSection title="Degerlem">
          <MetricRow
            label="F/K (P/E)"
            value={formatRatio(financials.peRatio)}
            hint="Fiyat / Kazanç"
          />
          <MetricRow
            label="PD/DD (P/B)"
            value={formatRatio(financials.pbRatio)}
            hint="Piyasa Degeri / Defter Degeri"
          />
          <MetricRow
            label="Piyasa Degeri"
            value={formatMarketCap(financials.marketCap)}
          />
          <MetricRow
            label="FD/FAVOK"
            value={formatRatio(financials.evToEbitda)}
            hint="Firma Degeri / FAVOK"
          />
          <MetricRow
            label="Fiyat/Satis"
            value={formatRatio(financials.priceToSales)}
          />
          <MetricRow
            label="Temttu Verimi"
            value={
              financials.dividendYield !== null
                ? formatPercent(financials.dividendYield)
                : '—'
            }
            isLast
          />
        </MetricSection>

        {/* Gelir ve Karlılık */}
        <MetricSection title="Gelir ve Karlilik">
          <MetricRow
            label="Gelir"
            value={financials.revenue !== null ? formatMarketCap(financials.revenue) : '—'}
          />
          <MetricRow
            label="Net Kar"
            value={financials.netIncome !== null ? formatMarketCap(financials.netIncome) : '—'}
          />
          <MetricRow
            label="Gelir Buyumesi (YoY)"
            value={financials.revenueGrowth !== null ? formatGrowth(financials.revenueGrowth) : '—'}
            highlight={
              financials.revenueGrowth !== null
                ? financials.revenueGrowth > 0
                  ? 'positive'
                  : 'negative'
                : 'neutral'
            }
          />
          <MetricRow
            label="Net Kar Buyumesi (YoY)"
            value={financials.earningsGrowth !== null ? formatGrowth(financials.earningsGrowth) : '—'}
            highlight={
              financials.earningsGrowth !== null
                ? financials.earningsGrowth > 0
                  ? 'positive'
                  : 'negative'
                : 'neutral'
            }
          />
          <MetricRow
            label="Brut Kar Marji"
            value={financials.grossMargin !== null ? formatPercent(financials.grossMargin) : '—'}
          />
          <MetricRow
            label="Faaliyet Kar Marji"
            value={financials.operatingMargin !== null ? formatPercent(financials.operatingMargin) : '—'}
          />
          <MetricRow
            label="Net Kar Marji"
            value={financials.netMargin !== null ? formatPercent(financials.netMargin) : '—'}
            isLast
          />
        </MetricSection>

        {/* Bilanço */}
        <MetricSection title="Bilanco ve Borc">
          <MetricRow
            label="ROE"
            value={financials.roe !== null ? formatPercent(financials.roe) : '—'}
            hint="Ozsermaye Karliligi"
            highlight={
              financials.roe !== null
                ? financials.roe > 0
                  ? 'positive'
                  : 'negative'
                : 'neutral'
            }
          />
          <MetricRow
            label="ROA"
            value={financials.roa !== null ? formatPercent(financials.roa) : '—'}
          />
          <MetricRow
            label="Borc/Ozsermaye"
            value={formatRatio(financials.debtToEquity)}
            hint="Dusuk daha iyi"
          />
          <MetricRow
            label="Cari Oran"
            value={formatRatio(financials.currentRatio)}
            hint=">1 tercih edilir"
            isLast
          />
        </MetricSection>

        {/* Hisse Başı */}
        <MetricSection title="Hisse Basi">
          <MetricRow
            label="HBK (EPS)"
            value={
              financials.eps !== null
                ? formatPrice(financials.eps, financials.currency === 'TRY' ? 'TL' : (financials.currency ?? 'TL'))
                : '—'
            }
          />
          <MetricRow
            label="Defter Degeri"
            value={
              financials.bookValue !== null
                ? formatPrice(financials.bookValue, financials.currency === 'TRY' ? 'TL' : (financials.currency ?? 'TL'))
                : '—'
            }
            isLast
          />
        </MetricSection>

        {/* Veri notu */}
        <Text style={[styles.dataNote, { color: colors.textMuted, fontSize: typography.xs }]}>
          Kaynak: Yahoo Finance · Veriler gecikmiş olabilir. Yatırım tavsiyesi değildir.
        </Text>

        {/* LLM Yorum */}
        <CommentaryCard financials={financials} />

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingBottom: 32,
  },
  backRow: {
    paddingTop: 8,
    paddingBottom: 4,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 12,
  },
  backText: {
    fontWeight: '500',
  },
  favoriteText: {
    fontWeight: '500',
  },
  headerSection: {
    paddingBottom: 24,
    gap: 6,
  },
  tickerBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tickerLabel: {
    fontWeight: '700',
    letterSpacing: 1,
  },
  companyName: {
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  price: {
    fontWeight: '700',
    letterSpacing: -1,
  },
  changePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  changeText: {
    fontWeight: '600',
  },
  range52: {
    marginTop: 2,
  },
  dataNote: {
    marginBottom: 12,
    lineHeight: 16,
  },
});
