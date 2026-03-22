export interface BistStock {
  ticker: string;
  name: string;
  sector: string;
}

export interface StockQuote {
  ticker: string;
  name: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string;
  volume: number | null;
  marketCap: number | null;
}

export interface StockFinancials {
  ticker: string;
  name: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string;

  // Değerleme
  peRatio: number | null;
  pbRatio: number | null;
  marketCap: number | null;
  evToEbitda: number | null;
  dividendYield: number | null;
  priceToSales: number | null;

  // Gelir tablosu
  revenue: number | null;
  netIncome: number | null;
  revenueGrowth: number | null;
  earningsGrowth: number | null;
  grossMargin: number | null;
  operatingMargin: number | null;
  netMargin: number | null;

  // Bilanço / Borç
  roe: number | null;
  roa: number | null;
  debtToEquity: number | null;
  currentRatio: number | null;

  // 52 hafta
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;

  // Hisse başı
  eps: number | null;
  bookValue: number | null;

  lastUpdated: string;
}

export interface Commentary {
  text: string;
  generatedAt: string;
  ticker: string;
}

export type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';
