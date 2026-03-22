# Quanta — Proje Belgeleri (Claude için)

## Proje Nedir

Kişisel kullanım için geliştirilmiş bir BIST hisse analiz uygulaması. Borsa İstanbul'da işlem gören hisselerin finansal verilerini çeker, düzenli gösterir ve GPT-4o-mini ile Türkçe yorum üretir. Yatırım tavsiyesi verme amacı yoktur; veri yorumlayıcı asistan rolündedir.

Uygulama adı: **Quanta**
Proje dizini: `/Users/mustafa/Desktop/borsa-app`

---

## Tech Stack

| Alan | Seçim | Versiyon |
|---|---|---|
| Framework | React Native + Expo | SDK 51 |
| Navigation | Expo Router v3 | File-based routing |
| State | Zustand | ^4.5.5 |
| Data Fetching | TanStack Query v5 | ^5.56.2 |
| Persistence | AsyncStorage | 1.23.1 |
| LLM | OpenAI (gpt-4o-mini) | ^4.57.0 |
| Finance API | Yahoo Finance (gayri resmi) | — |
| Language | TypeScript | ^5.3.3 |

---

## Klasör Yapısı

```
borsa-app/
├── app/                          # Expo Router screens
│   ├── _layout.tsx               # Root layout — QueryClient + store init
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Tab bar (Ana Sayfa, Arama, Favoriler)
│   │   ├── index.tsx             # BIST30 listesi
│   │   ├── search.tsx            # Hisse arama (tüm BIST)
│   │   └── favorites.tsx         # Favoriler
│   └── stock/
│       └── [ticker].tsx          # Hisse detay + finansal metrikler + LLM yorum
├── src/
│   ├── api/
│   │   ├── yahooFinance.ts       # Yahoo Finance API layer
│   │   └── openai.ts             # GPT-4o-mini servis katmanı
│   ├── components/
│   │   ├── StockCard.tsx         # Liste kartı (ticker, fiyat, değişim)
│   │   ├── MetricRow.tsx         # Metrik satırı + MetricSection wrapper
│   │   ├── CommentaryCard.tsx    # LLM yorum kartı (butonu + sonuç)
│   │   ├── LoadingState.tsx      # Full-screen + inline loading
│   │   ├── ErrorState.tsx        # Hata ekranı + retry
│   │   └── EmptyState.tsx        # Boş durum
│   ├── constants/
│   │   ├── bist30.ts             # BIST30 listesi + 100+ popüler BIST hissesi
│   │   └── theme.ts              # Dark/Light renk sistemi, typography, spacing
│   ├── hooks/
│   │   ├── useStockData.ts       # TanStack Query wrappers (quote, financials, bulk)
│   │   ├── useStockSearch.ts     # Local + Yahoo remote hibrit arama (300ms debounce)
│   │   └── useTheme.ts           # isDark + colors + typography erişim hook'u
│   ├── stores/
│   │   ├── favoritesStore.ts     # Zustand — AsyncStorage (@quanta_favorites)
│   │   ├── recentStore.ts        # Zustand — AsyncStorage (@quanta_recent, max 10)
│   │   └── themeStore.ts         # Zustand — AsyncStorage (@quanta_theme)
│   ├── types/
│   │   └── stock.ts              # BistStock, StockQuote, StockFinancials, Commentary
│   └── utils/
│       ├── formatters.ts         # Para, yüzde, oran, büyüme formatlama
│       └── promptBuilder.ts      # LLM için finansal veri → prompt dönüştürücü
├── .env                          # EXPO_PUBLIC_OPENAI_API_KEY (git'e gitmiyor)
├── app.json                      # Expo config — slug: quanta, bundle: com.personal.quanta
├── babel.config.js               # module-resolver ile @/* → src/* alias
├── tsconfig.json                 # strict mode, paths: @/* → src/*
└── package.json
```

---

## Önemli Kararlar ve Nedenler

### Path Alias
`@/*` → `src/*` şeklinde alias tanımlı. `babel.config.js` (module-resolver) ve `tsconfig.json` (paths) her ikisinde de var. Import'larda `import { X } from '@/components/X'` kullanılıyor.

### Yahoo Finance API
Gayri resmi, ücretsiz, API key gerektirmez. İki endpoint kullanılıyor:
- Quote: `v8/finance/chart/{ticker}.IS` — fiyat, değişim
- Summary: `v10/finance/quoteSummary/{ticker}.IS?modules=financialData,defaultKeyStatistics,summaryDetail,incomeStatementHistory,balanceSheetHistory` — tüm finansal metrikler

BIST ticker'ları Yahoo'da `.IS` suffix ile çalışır (örn: `THYAO.IS`). `toYahooTicker()` fonksiyonu bunu hallediyor (`src/constants/bist30.ts`).

Fallback: query1 → query2 sıralamasıyla denenir. Rate limit için BIST30 5'erli chunk'lara bölünür, aralarında 300ms bekleme var.

### Eksik Veri Yaklaşımı
`safeNumber()` helper'ı tüm Yahoo response değerlerini güvenli parse eder, null döner. Uygulama boyunca `null` değerler `—` olarak gösterilir, asla uydurma veri kullanılmaz. Bazı metrikler (gelir büyümesi) API'den gelmezse incomeStatementHistory'den hesaplanır.

### LLM Entegrasyonu
`src/utils/promptBuilder.ts` finansal verileri tutarlı bir metin formatına çevirir. System prompt yatırım tavsiyesi vermemesini, Türkçe yazmasını, eksik veriyi uydurmayı reddetmesini söyler. Temperature: 0.4, max_tokens: 600.

Model: **gpt-4o-mini** (kullanıcı gpt-5.4-mini dedi ama bu model yok, 4o-mini seçildi).

### State Yönetimi
- **TanStack Query**: tüm API çağrıları, 5dk staleTime, retry:1-2
- **Zustand**: sadece client-side state (favoriler, son bakılanlar, tema). AsyncStorage ile otomatik persist.
- Context/Redux yok, overengineering yapılmadı.

### Tema
Dark mode default. `useTheme()` hook'u `colors`, `typography`, `spacing`, `radius` döner. Her component `colors.background`, `colors.card` vb. kullanır, hardcoded renk yok.

---

## Ekranlar

| Ekran | Route | Açıklama |
|---|---|---|
| Ana Sayfa | `/(tabs)/` | BIST30, FlatList, pull-to-refresh |
| Arama | `/(tabs)/search` | Local liste + Yahoo search, debounce |
| Favoriler | `/(tabs)/favorites` | AsyncStorage'dan, pull-to-refresh |
| Hisse Detay | `/stock/[ticker]` | Tüm metrikler + CommentaryCard |

---

## Finansal Metrikler (Detay Ekranı)

Gösterilen metrikler:
- F/K (P/E), PD/DD (P/B), Piyasa Değeri, FD/FAVÖK, Fiyat/Satış, Temettü Verimi
- Gelir, Net Kar, Gelir Büyümesi (YoY), Net Kar Büyümesi (YoY)
- Brüt/Faaliyet/Net Kar Marjı
- ROE, ROA, Borç/Özsermaye, Cari Oran
- HBK (EPS), Defter Değeri
- 52 Hafta Yüksek/Düşük

---

## iOS Build

```bash
npx expo prebuild --platform ios   # ios/ klasörünü oluşturur
cd ios && pod install               # CocoaPods bağımlılıkları
open ios/Quanta.xcworkspace         # Xcode'da .xcworkspace aç (.xcodeproj değil)
```

Bundle ID: `com.personal.quanta`
Xcode'da Signing > Team seçilmesi gerekir.

`openai` paketi için "Cannot resolve path" uyarısı çıkar — zararsız, saf JS paketi.

---

## Bilinen Sınırlamalar

- Yahoo Finance gayri resmi API — değişebilir, zaman zaman rate limit yiyebilir
- Veriler gerçek zamanlı değil (15-20 dk gecikme genellikle)
- Bazı küçük BIST hisseleri için finansal veri eksik olabilir — uygulama `—` gösterir
- BIST30 listesi sabit (local), endeks kompozisyonu değişince manuel güncelleme gerekir

---

## Gelecek Faz Fikirleri (Henüz Yapılmadı)

- Fiyat grafiği (sparkline veya tam chart)
- Dark/light mode toggle UI'da
- BIST endeks genel durumu (XU100, XU030 genel)
- Push notification (fiyat alarmı)
- Widget (iOS home screen)
- Hisse notları (kişisel not ekleyebilme)
- Birden fazla hisseyi karşılaştırma ekranı
