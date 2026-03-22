// Para birimi formatla
export function formatCurrency(
  value: number | null,
  currency: string = 'TRY',
  decimals: number = 2
): string {
  if (value === null || value === undefined) return '—';

  const absValue = Math.abs(value);

  // Büyük sayılar için kısaltma
  if (absValue >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(1)}T ${currency}`;
  }
  if (absValue >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B ${currency}`;
  }
  if (absValue >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M ${currency}`;
  }

  return `${value.toFixed(decimals)} ${currency}`;
}

// Piyasa değeri formatla (TL cinsinden)
export function formatMarketCap(value: number | null): string {
  if (value === null || value === undefined) return '—';

  if (value >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(2)} Trilyon TL`;
  }
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)} Milyar TL`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)} Milyon TL`;
  }

  return `${value.toLocaleString('tr-TR')} TL`;
}

// Yüzde formatla
export function formatPercent(
  value: number | null,
  decimals: number = 2,
  showSign: boolean = false
): string {
  if (value === null || value === undefined) return '—';

  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${(value * 100).toFixed(decimals)}%`;
}

// Zaten yüzde olan değer için (örn: changePercent direkt yüzde geliyor)
export function formatPercentDirect(
  value: number | null,
  decimals: number = 2
): string {
  if (value === null || value === undefined) return '—';

  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

// Oran formatla (F/K, PD/DD gibi)
export function formatRatio(value: number | null, decimals: number = 2): string {
  if (value === null || value === undefined) return '—';
  if (value < 0) return `${value.toFixed(decimals)}x`;
  return `${value.toFixed(decimals)}x`;
}

// Hisse fiyatı formatla
export function formatPrice(value: number | null, currency: string = 'TL'): string {
  if (value === null || value === undefined) return '—';

  if (value >= 1000) {
    return `${value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
  }
  return `${value.toFixed(2)} ${currency}`;
}

// Değer değişimi için renk belirle
export function getChangeColor(
  value: number | null,
  colors: { positive: string; negative: string; neutral: string }
): string {
  if (value === null || value === undefined) return colors.neutral;
  if (value > 0) return colors.positive;
  if (value < 0) return colors.negative;
  return colors.neutral;
}

// Sayı formatla (volume, gelir gibi)
export function formatNumber(value: number | null): string {
  if (value === null || value === undefined) return '—';

  if (value >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(2)}T`;
  }
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return value.toFixed(0);
}

// Büyüme oranı formatla
export function formatGrowth(value: number | null): string {
  if (value === null || value === undefined) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${(value * 100).toFixed(1)}%`;
}

// Tarih formatla
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}
