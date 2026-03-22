import React, { useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStockSearch } from '@/hooks/useStockSearch';
import { EmptyState } from '@/components/EmptyState';

interface SearchResult {
  ticker: string;
  name: string;
  sector?: string;
  source: 'local' | 'remote';
}

export default function SearchScreen() {
  const { colors, typography, spacing, radius } = useTheme();
  const { query, setQuery, results, isSearching, clearSearch } = useStockSearch();

  const handleStockPress = useCallback((ticker: string) => {
    router.push(`/stock/${ticker}`);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: SearchResult }) => (
      <TouchableOpacity
        style={[
          styles.resultItem,
          {
            backgroundColor: colors.card,
            borderColor: colors.cardBorder,
          },
        ]}
        onPress={() => handleStockPress(item.ticker)}
        activeOpacity={0.7}
      >
        <View style={styles.resultLeft}>
          <View style={[styles.tickerBadge, { backgroundColor: colors.primaryMuted }]}>
            <Text style={[styles.ticker, { color: colors.primary, fontSize: typography.sm }]}>
              {item.ticker}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.text, fontSize: typography.sm }]} numberOfLines={1}>
            {item.name}
          </Text>
          {item.sector && (
            <Text style={[styles.sector, { color: colors.textMuted, fontSize: typography.xs }]}>
              {item.sector}
            </Text>
          )}
        </View>
        <Text style={[styles.arrow, { color: colors.textMuted }]}>›</Text>
      </TouchableOpacity>
    ),
    [colors, typography, handleStockPress]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { paddingHorizontal: spacing.base }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontSize: typography.xl }]}>
            Hisse Ara
          </Text>
        </View>

        {/* Arama kutusu */}
        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: colors.inputBackground,
              borderColor: colors.inputBorder,
              borderRadius: radius.md,
            },
          ]}
        >
          <TextInput
            style={[styles.input, { color: colors.text, fontSize: typography.base }]}
            placeholder="Ticker veya şirket adı girin..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="search"
          />
          {(query.length > 0 || isSearching) && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              {isSearching ? (
                <ActivityIndicator size="small" color={colors.textSecondary} />
              ) : (
                <Text style={[styles.clearText, { color: colors.textSecondary }]}>×</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Sonuçlar */}
        <FlatList
          data={results}
          keyExtractor={(item) => item.ticker}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            query.length === 0 ? (
              <View style={styles.hint}>
                <Text style={[styles.hintTitle, { color: colors.textSecondary, fontSize: typography.sm }]}>
                  BIST'te işlem gören tüm hisseler desteklenir.
                </Text>
                <Text style={[styles.hintSub, { color: colors.textMuted, fontSize: typography.xs }]}>
                  Ticker veya şirket adıyla arayabilirsiniz.
                </Text>
                <Text style={[styles.hintSub, { color: colors.textMuted, fontSize: typography.xs }]}>
                  Örnek: THYAO, GARAN, Migros, Turkcell
                </Text>
              </View>
            ) : isSearching ? null : (
              <EmptyState
                title="Sonuç bulunamadı"
                subtitle={`"${query}" ile eşleşen hisse bulunamadı.`}
              />
            )
          }
          ListFooterComponent={<View style={{ height: 24 }} />}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 48,
    fontWeight: '400',
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  clearText: {
    fontSize: 22,
    lineHeight: 24,
  },
  list: {
    paddingBottom: 16,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  resultLeft: {
    flex: 1,
    marginRight: 8,
    gap: 3,
  },
  tickerBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 1,
  },
  ticker: {
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  name: {
    fontWeight: '400',
  },
  sector: {},
  arrow: {
    fontSize: 22,
    fontWeight: '300',
  },
  hint: {
    paddingTop: 24,
    gap: 6,
  },
  hintTitle: {
    fontWeight: '500',
    lineHeight: 20,
  },
  hintSub: {
    lineHeight: 18,
  },
});
