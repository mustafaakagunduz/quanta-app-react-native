import { useQuery, useQueries } from '@tanstack/react-query';
import { fetchStockFinancials, fetchStockQuote, fetchMultipleQuotes } from '@/api/yahooFinance';
import { BIST30 } from '@/constants/bist30';
import { StockQuote } from '@/types/stock';

// Tek hisse için detaylı finansal veri
export function useStockFinancials(ticker: string) {
  return useQuery({
    queryKey: ['stock', 'financials', ticker],
    queryFn: () => fetchStockFinancials(ticker),
    staleTime: 5 * 60 * 1000,        // 5 dakika
    gcTime: 30 * 60 * 1000,          // 30 dakika cache'te tut
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    enabled: ticker.length > 0,
  });
}

// Tek hisse quote (fiyat + değişim)
export function useStockQuote(ticker: string) {
  return useQuery({
    queryKey: ['stock', 'quote', ticker],
    queryFn: () => fetchStockQuote(ticker),
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
    enabled: ticker.length > 0,
  });
}

// BIST30 listesi için toplu quote
export function useBist30Quotes() {
  const tickers = BIST30.map((s) => s.ticker);

  return useQuery({
    queryKey: ['bist30', 'quotes'],
    queryFn: async () => {
      const quoteMap = await fetchMultipleQuotes(tickers);
      // Map'i ticker -> StockQuote şeklinde döndür
      return quoteMap;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
}

// Favoriler için toplu quote
export function useFavoriteQuotes(tickers: string[]) {
  return useQuery({
    queryKey: ['favorites', 'quotes', tickers.sort().join(',')],
    queryFn: async () => fetchMultipleQuotes(tickers),
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    enabled: tickers.length > 0,
    retry: 1,
  });
}
