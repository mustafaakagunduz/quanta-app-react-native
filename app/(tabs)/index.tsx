import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useBist30Quotes } from '@/hooks/useStockData';
import { useRecentStore } from '@/stores/recentStore';
import { BIST30 } from '@/constants/bist30';
import { StockCard } from '@/components/StockCard';
import { ErrorState } from '@/components/ErrorState';

export default function HomeScreen() {
  const { colors, typography, spacing } = useTheme();
  const { data: quotesMap, isLoading, isError, error, refetch, isRefetching } = useBist30Quotes();

  const handleStockPress = useCallback(
    (ticker: string) => {
      router.push(`/stock/${ticker}`);
    },
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: typeof BIST30[0] }) => {
      const quote = quotesMap?.get(item.ticker) ?? null;
      return (
        <StockCard
          ticker={item.ticker}
          name={item.name}
          sector={item.sector}
          quote={quote}
          isLoading={isLoading}
          onPress={() => handleStockPress(item.ticker)}
        />
      );
    },
    [quotesMap, isLoading, handleStockPress]
  );

  if (isError && !quotesMap) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState
          message={error instanceof Error ? error.message : 'BIST30 verisi alınamadı'}
          onRetry={refetch}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <FlatList
        data={BIST30}
        keyExtractor={(item) => item.ticker}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingHorizontal: spacing.base }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text, fontSize: typography.xl }]}>
              BIST 30
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
              {isLoading ? 'Veriler yükleniyor...' : `${BIST30.length} hisse`}
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 24 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  list: {
    paddingBottom: 16,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 20,
    gap: 4,
  },
  title: {
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontWeight: '400',
  },
});
