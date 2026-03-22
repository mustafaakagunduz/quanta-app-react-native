import OpenAI from 'openai';
import { StockFinancials, Commentary } from '@/types/stock';
import { buildAnalysisPrompt } from '@/utils/promptBuilder';

const openai = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '',
  dangerouslyAllowBrowser: true,
});

export async function generateCommentary(
  financials: StockFinancials
): Promise<Commentary> {
  const promptJson = buildAnalysisPrompt(financials);
  const { system, user } = JSON.parse(promptJson) as { system: string; user: string };

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature: 0.4,
      max_tokens: 600,
    });

    const text = response.choices[0]?.message?.content?.trim() ?? '';

    if (!text) {
      throw new Error('LLM boş yanıt döndürdü');
    }

    return {
      ticker: financials.ticker,
      text,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        throw new Error('OpenAI API anahtarı geçersiz. Lütfen .env dosyasını kontrol et.');
      }
      if (error.status === 429) {
        throw new Error('API istek limiti aşıldı. Lütfen birkaç saniye bekle.');
      }
      throw new Error(`OpenAI hatası (${error.status}): ${error.message}`);
    }
    throw new Error(
      `Yorum oluşturulamadı: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`
    );
  }
}
