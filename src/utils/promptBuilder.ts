import { StockFinancials } from '@/types/stock';
import { formatRatio, formatPercent, formatMarketCap, formatGrowth, formatPrice } from './formatters';

export function buildAnalysisPrompt(financials: StockFinancials): string {
  const lines: string[] = [];

  lines.push(`Hisse: ${financials.ticker}`);
  lines.push(`Şirket: ${financials.name}`);
  lines.push(`Güncel Fiyat: ${formatPrice(financials.price, financials.currency || 'TL')}`);
  lines.push(`Günlük Değişim: ${financials.changePercent !== null ? `${financials.changePercent?.toFixed(2)}%` : 'Veri yok'}`);

  lines.push('\n--- DEĞERLEME ---');
  lines.push(`F/K (P/E): ${formatRatio(financials.peRatio)}`);
  lines.push(`PD/DD (P/B): ${formatRatio(financials.pbRatio)}`);
  lines.push(`Piyasa Değeri: ${formatMarketCap(financials.marketCap)}`);
  lines.push(`FD/FAVÖK: ${formatRatio(financials.evToEbitda)}`);
  lines.push(`Temettü Verimi: ${financials.dividendYield !== null ? formatPercent(financials.dividendYield) : 'Veri yok'}`);
  lines.push(`Fiyat/Satış: ${formatRatio(financials.priceToSales)}`);

  lines.push('\n--- GELİR VE KARLILIK ---');
  lines.push(`Gelir: ${financials.revenue !== null ? formatMarketCap(financials.revenue) : 'Veri yok'}`);
  lines.push(`Net Kar: ${financials.netIncome !== null ? formatMarketCap(financials.netIncome) : 'Veri yok'}`);
  lines.push(`Gelir Büyümesi (YoY): ${financials.revenueGrowth !== null ? formatGrowth(financials.revenueGrowth) : 'Veri yok'}`);
  lines.push(`Net Kar Büyümesi (YoY): ${financials.earningsGrowth !== null ? formatGrowth(financials.earningsGrowth) : 'Veri yok'}`);
  lines.push(`Brüt Kar Marjı: ${financials.grossMargin !== null ? formatPercent(financials.grossMargin) : 'Veri yok'}`);
  lines.push(`Faaliyet Kar Marjı: ${financials.operatingMargin !== null ? formatPercent(financials.operatingMargin) : 'Veri yok'}`);
  lines.push(`Net Kar Marjı: ${financials.netMargin !== null ? formatPercent(financials.netMargin) : 'Veri yok'}`);

  lines.push('\n--- BİLANÇO / BORÇ ---');
  lines.push(`ROE (Özsermaye Karlılığı): ${financials.roe !== null ? formatPercent(financials.roe) : 'Veri yok'}`);
  lines.push(`ROA: ${financials.roa !== null ? formatPercent(financials.roa) : 'Veri yok'}`);
  lines.push(`Borç/Özsermaye: ${formatRatio(financials.debtToEquity)}`);
  lines.push(`Cari Oran: ${formatRatio(financials.currentRatio)}`);

  lines.push('\n--- 52 HAFTA ---');
  lines.push(`52 Hafta Yüksek: ${formatPrice(financials.fiftyTwoWeekHigh, financials.currency || 'TL')}`);
  lines.push(`52 Hafta Düşük: ${formatPrice(financials.fiftyTwoWeekLow, financials.currency || 'TL')}`);

  const systemPrompt = `Sen bir finansal veri yorumlayıcısısın. Görevin verilen finansal verileri analiz edip yatırımcıya anlaşılır, dürüst ve veri odaklı bir Türkçe yorum sunmak.

Kurallar:
- Kesinlikle "al", "sat", "tut" gibi yatırım tavsiyesi verme
- Veri yoksa "bu veri mevcut değil" de, uydurma
- Hissenin pahalı mı ucuz mu göründüğünü F/K, PD/DD, büyüme ve sektör normlarına bakarak değerlendir
- Güçlü yönleri ve riskleri dengeli sun
- "Ucuz görünüyorsa ama neden ucuz olabilir?" nüansını mutlaka ekle
- Türkçe, sade ve anlaşılır yaz
- 200-350 kelime arasında tut
- Emojisiz, madde işareti veya paragraf formatında yaz
- Spekülatif öngörüde bulunma`;

  const userPrompt = `Aşağıdaki finansal verilere bakarak ${financials.ticker} hissesi hakkında yorum yap:\n\n${lines.join('\n')}`;

  return JSON.stringify({ system: systemPrompt, user: userPrompt });
}
