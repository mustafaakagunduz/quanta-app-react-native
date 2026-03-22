import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useFavoritesStore } from '@/stores/favoritesStore';
import { useFavoriteQuotes } from '@/hooks/useStockData';
import { ALL_BIST_STOCKS } from '@/constants/bist30';
import { StockCard } from '@/components/StockCard';
import { EmptyState } from '@/components/EmptyState';

export default function FavoritesScreen() {
  const { colors, typography, spacing } = useTheme();
  const favorites = useFavoritesStore((s) => s.favorites);
  const { data: quotesMap, isLoading, refetch, isRefetching } = useFavoriteQuotes(favorites);

  const handleStockPress = useCallback((ticker: string) => {
    router.push(`/stock/${ticker}`);
  }, []);

  const renderItem = useCallback(
    ({ item: ticker }: { item: string }) => {
      const stock = ALL_BIST_STOCKS.find((s) => s.ticker === ticker);
      const quote = quotesMap?.get(ticker) ?? null;

      return (
        <StockCard
          ticker={ticker}
          name={stock?.name ?? ticker}
          sector={stock?.sector}
          quote={quote}
          isLoading={isLoading}
          onPress={() => handleStockPress(ticker)}
        />
      );
    },
    [quotesMap, isLoading, handleStockPress]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingHorizontal: spacing.base },
          favorites.length === 0 && styles.emptyList,
        ]}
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
              Favoriler
            </Text>
            {favorites.length > 0 && (
              <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
                {favorites.length} hisse
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Henüz favori yok"
            subtitle="Hisse detay ekranından favorilere ekleyebilirsiniz."
          />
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
    flexGrow: 1,
  },
  emptyList: {
    flex: 1,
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
