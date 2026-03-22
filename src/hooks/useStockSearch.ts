import { useState, useCallback, useEffect, useRef } from 'react';
import { ALL_BIST_STOCKS } from '@/constants/bist30';
import { searchStocks } from '@/api/yahooFinance';
import { BistStock } from '@/types/stock';

interface SearchResult {
  ticker: string;
  name: string;
  sector?: string;
  source: 'local' | 'remote';
}

export function useStockSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchLocal = useCallback((q: string): SearchResult[] => {
    const lower = q.toLowerCase().trim();
    if (!lower) return [];

    return ALL_BIST_STOCKS.filter(
      (s) =>
        s.ticker.toLowerCase().includes(lower) ||
        s.name.toLowerCase().includes(lower) ||
        s.sector.toLowerCase().includes(lower)
    )
      .slice(0, 15)
      .map((s) => ({
        ticker: s.ticker,
        name: s.name,
        sector: s.sector,
        source: 'local' as const,
      }));
  }, []);

  const search = useCallback(async (q: string) => {
    const trimmed = q.trim();

    if (!trimmed) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    // Önce local sonuçları hemen göster
    const localResults = searchLocal(trimmed);
    setResults(localResults);

    // 3+ karakter girildiyse Yahoo'da da ara
    if (trimmed.length >= 2) {
      setIsSearching(true);
      try {
        const remoteResults = await searchStocks(trimmed);

        // Local'de olmayan remote sonuçları ekle
        const localTickers = new Set(localResults.map((r) => r.ticker));
        const newRemote = remoteResults
          .filter((r) => !localTickers.has(r.ticker))
          .map((r) => ({
            ticker: r.ticker,
            name: r.name,
            source: 'remote' as const,
          }));

        setResults([...localResults, ...newRemote]);
      } catch {
        // Remote başarısız olursa local sonuçlarla devam et
      } finally {
        setIsSearching(false);
      }
    }
  }, [searchLocal]);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      search(query);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, search]);

  return {
    query,
    setQuery,
    results,
    isSearching,
    clearSearch: () => {
      setQuery('');
      setResults([]);
    },
  };
}
