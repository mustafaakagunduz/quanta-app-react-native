import { StockQuote, StockFinancials } from '@/types/stock';
import { toYahooTicker } from '@/constants/bist30';

const BASE_URL = 'https://query1.finance.yahoo.com';
const BASE_URL_2 = 'https://query2.finance.yahoo.com';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  Accept: 'application/json',
  'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
};

// Güvenli sayı çıkar
function safeNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return isNaN(n) ? null : n;
}

// Fetch wrapper — önce query1 dener, başarısız olursa query2
async function fetchWithFallback(path: string): Promise<unknown> {
  const urls = [
    `${BASE_URL}${path}`,
    `${BASE_URL_2}${path}`,
  ];

  let lastError: Error | null = null;

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: HEADERS,
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error('Tüm endpointler başarısız oldu');
}

// Tek hisse fiyat verisi (quote)
export async function fetchStockQuote(ticker: string): Promise<StockQuote> {
  const yahooTicker = toYahooTicker(ticker);

  try {
    const data = await fetchWithFallback(
      `/v8/finance/chart/${encodeURIComponent(yahooTicker)}?interval=1d&range=1d&includePrePost=false`
    ) as any;

    const result = data?.chart?.result?.[0];
    if (!result) {
      throw new Error('Hisse verisi bulunamadı');
    }

    const meta = result.meta;
    const price = safeNumber(meta?.regularMarketPrice);
    const previousClose = safeNumber(meta?.chartPreviousClose ?? meta?.previousClose);
    const change =
      price !== null && previousClose !== null ? price - previousClose : null;
    const changePercent =
      change !== null && previousClose !== null && previousClose !== 0
        ? (change / previousClose) * 100
        : null;

    return {
      ticker,
      name: meta?.longName ?? meta?.shortName ?? ticker,
      price,
      change,
      changePercent,
      currency: meta?.currency ?? 'TRY',
      volume: safeNumber(meta?.regularMarketVolume),
      marketCap: null, // quote endpoint'ten gelmiyor, summary'den gelecek
    };
  } catch (error) {
    throw new Error(
      `${ticker} fiyat verisi alınamadı: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`
    );
  }
}

// Toplu hisse fiyatları (birden fazla ticker)
export async function fetchMultipleQuotes(
  tickers: string[]
): Promise<Map<string, StockQuote>> {
  const results = new Map<string, StockQuote>();

  // Paralel olarak çek (max 5 eş zamanlı)
  const chunks = chunkArray(tickers, 5);

  for (const chunk of chunks) {
    const promises = chunk.map((ticker) =>
      fetchStockQuote(ticker)
        .then((quote) => ({ ticker, quote, error: null }))
        .catch((error) => ({ ticker, quote: null, error }))
    );

    const settled = await Promise.all(promises);

    for (const { ticker, quote } of settled) {
      if (quote) {
        results.set(ticker, quote);
      }
    }

    // Rate limiting — chunk'lar arası kısa bekleme
    if (chunks.indexOf(chunk) < chunks.length - 1) {
      await sleep(300);
    }
  }

  return results;
}

// Detaylı finansal veriler
export async function fetchStockFinancials(ticker: string): Promise<StockFinancials> {
  const yahooTicker = toYahooTicker(ticker);

  const modules = [
    'financialData',
    'defaultKeyStatistics',
    'summaryDetail',
    'incomeStatementHistory',
    'balanceSheetHistory',
  ].join(',');

  try {
    const [summaryData, quoteData] = await Promise.all([
      fetchWithFallback(
        `/v10/finance/quoteSummary/${encodeURIComponent(yahooTicker)}?modules=${modules}&lang=en-US&region=TR`
      ) as Promise<any>,
      fetchWithFallback(
        `/v8/finance/chart/${encodeURIComponent(yahooTicker)}?interval=1d&range=1d`
      ) as Promise<any>,
    ]);

    const result = summaryData?.quoteSummary?.result?.[0];
    const quoteResult = quoteData?.chart?.result?.[0];

    if (!result && !quoteResult) {
      throw new Error('Hisse bulunamadı');
    }

    const financialData = result?.financialData ?? {};
    const keyStats = result?.defaultKeyStatistics ?? {};
    const summaryDetail = result?.summaryDetail ?? {};
    const quoteMeta = quoteResult?.meta ?? {};

    const price = safeNumber(
      financialData?.currentPrice?.raw ?? quoteMeta?.regularMarketPrice
    );
    const previousClose = safeNumber(quoteMeta?.chartPreviousClose ?? quoteMeta?.previousClose);
    const change =
      price !== null && previousClose !== null ? price - previousClose : null;
    const changePercent =
      change !== null && previousClose !== null && previousClose !== 0
        ? (change / previousClose) * 100
        : null;

    // Gelir büyümesi: son iki yıl karşılaştırması
    const incomeStatements =
      result?.incomeStatementHistory?.incomeStatementHistory ?? [];
    let revenueGrowth = safeNumber(financialData?.revenueGrowth?.raw);
    let earningsGrowth = safeNumber(financialData?.earningsGrowth?.raw);

    // API'den gelmediyse hesapla
    if (revenueGrowth === null && incomeStatements.length >= 2) {
      const recentRevenue = safeNumber(incomeStatements[0]?.totalRevenue?.raw);
      const prevRevenue = safeNumber(incomeStatements[1]?.totalRevenue?.raw);
      if (recentRevenue !== null && prevRevenue !== null && prevRevenue !== 0) {
        revenueGrowth = (recentRevenue - prevRevenue) / Math.abs(prevRevenue);
      }
    }

    if (earningsGrowth === null && incomeStatements.length >= 2) {
      const recentNI = safeNumber(incomeStatements[0]?.netIncome?.raw);
      const prevNI = safeNumber(incomeStatements[1]?.netIncome?.raw);
      if (recentNI !== null && prevNI !== null && prevNI !== 0) {
        earningsGrowth = (recentNI - prevNI) / Math.abs(prevNI);
      }
    }

    return {
      ticker,
      name: quoteMeta?.longName ?? quoteMeta?.shortName ?? ticker,
      price,
      change,
      changePercent,
      currency: quoteMeta?.currency ?? summaryDetail?.currency ?? 'TRY',

      // Değerleme
      peRatio:
        safeNumber(summaryDetail?.trailingPE?.raw) ??
        safeNumber(keyStats?.trailingPE?.raw),
      pbRatio:
        safeNumber(keyStats?.priceToBook?.raw) ??
        safeNumber(summaryDetail?.priceToBook?.raw),
      marketCap:
        safeNumber(summaryDetail?.marketCap?.raw) ??
        safeNumber(keyStats?.marketCap?.raw),
      evToEbitda: safeNumber(keyStats?.enterpriseToEbitda?.raw),
      dividendYield: safeNumber(summaryDetail?.dividendYield?.raw),
      priceToSales: safeNumber(keyStats?.priceToSalesTrailing12Months?.raw),

      // Gelir / Karlılık
      revenue: safeNumber(financialData?.totalRevenue?.raw),
      netIncome:
        safeNumber(financialData?.netIncomeToCommon?.raw) ??
        safeNumber(incomeStatements[0]?.netIncome?.raw),
      revenueGrowth,
      earningsGrowth,
      grossMargin: safeNumber(financialData?.grossMargins?.raw),
      operatingMargin: safeNumber(financialData?.operatingMargins?.raw),
      netMargin: safeNumber(financialData?.profitMargins?.raw),

      // Bilanço
      roe: safeNumber(financialData?.returnOnEquity?.raw),
      roa: safeNumber(financialData?.returnOnAssets?.raw),
      debtToEquity: safeNumber(financialData?.debtToEquity?.raw),
      currentRatio: safeNumber(financialData?.currentRatio?.raw),

      // 52 Hafta
      fiftyTwoWeekHigh:
        safeNumber(summaryDetail?.fiftyTwoWeekHigh?.raw) ??
        safeNumber(quoteMeta?.fiftyTwoWeekHigh),
      fiftyTwoWeekLow:
        safeNumber(summaryDetail?.fiftyTwoWeekLow?.raw) ??
        safeNumber(quoteMeta?.fiftyTwoWeekLow),

      // Hisse başı
      eps: safeNumber(keyStats?.trailingEps?.raw),
      bookValue: safeNumber(keyStats?.bookValue?.raw),

      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    throw new Error(
      `${ticker} finansal verisi alınamadı: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`
    );
  }
}

// Hisse arama (Yahoo Finance search endpoint)
export async function searchStocks(query: string): Promise<Array<{ ticker: string; name: string; exchange: string }>> {
  if (!query || query.trim().length < 1) return [];

  try {
    const data = await fetchWithFallback(
      `/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=20&newsCount=0&listsCount=0&enableFuzzyQuery=false&enableNavLinks=false&enableEnhancedTrivialQuery=true`
    ) as any;

    const quotes = data?.finance?.result?.[0]?.quotes ?? [];

    return quotes
      .filter((q: any) => {
        // Sadece BIST hisselerini göster (exchange: IST veya .IS suffix)
        return (
          q.symbol?.endsWith('.IS') ||
          q.exchange === 'IST' ||
          q.exchDisp === 'Istanbul'
        );
      })
      .map((q: any) => ({
        ticker: q.symbol?.replace('.IS', '') ?? q.symbol,
        name: q.longname ?? q.shortname ?? q.symbol,
        exchange: q.exchDisp ?? q.exchange ?? 'BIST',
      }));
  } catch {
    return [];
  }
}

// Yardımcı fonksiyonlar
function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
