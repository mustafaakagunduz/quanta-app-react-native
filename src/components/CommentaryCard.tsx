import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { generateCommentary } from '@/api/openai';
import { StockFinancials, Commentary } from '@/types/stock';
import { formatDate } from '@/utils/formatters';

interface CommentaryCardProps {
  financials: StockFinancials;
}

export function CommentaryCard({ financials }: CommentaryCardProps) {
  const { colors, typography, spacing } = useTheme();
  const [commentary, setCommentary] = useState<Commentary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await generateCommentary(financials);
      setCommentary(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yorum oluşturulurken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.cardBorder },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontSize: typography.xs }]}>
        YAPAY ZEKA YORUMU
      </Text>

      {!commentary && !isLoading && !error && (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontSize: typography.sm }]}>
            Finansal veriler GPT-4o-mini modeline gönderilip Türkçe yorum üretilir.
          </Text>
          <Text style={[styles.disclaimer, { color: colors.textMuted, fontSize: typography.xs }]}>
            Bu yorum yatırım tavsiyesi değildir.
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleGenerate}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, { fontSize: typography.sm }]}>
              Yorumla
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {isLoading && (
        <View style={styles.loadingState}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary, fontSize: typography.sm }]}>
            Analiz ediliyor...
          </Text>
        </View>
      )}

      {error && (
        <View style={styles.errorState}>
          <Text style={[styles.errorText, { color: colors.negative, fontSize: typography.sm }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { borderColor: colors.cardBorder }]}
            onPress={handleGenerate}
            activeOpacity={0.7}
          >
            <Text style={[styles.retryText, { color: colors.textSecondary, fontSize: typography.xs }]}>
              Tekrar dene
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {commentary && (
        <View style={styles.commentaryContent}>
          <Text style={[styles.commentaryText, { color: colors.text, fontSize: typography.sm }]}>
            {commentary.text}
          </Text>
          <View style={[styles.footer, { borderTopColor: colors.divider }]}>
            <Text style={[styles.footerText, { color: colors.textMuted, fontSize: typography.xs }]}>
              GPT-4o-mini · {formatDate(commentary.generatedAt)}
            </Text>
            <TouchableOpacity onPress={handleGenerate} activeOpacity={0.7}>
              <Text style={[styles.refreshText, { color: colors.primary, fontSize: typography.xs }]}>
                Yenile
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 12,
  },
  emptyState: {
    gap: 8,
  },
  emptyText: {
    lineHeight: 20,
  },
  disclaimer: {
    lineHeight: 16,
    marginBottom: 4,
  },
  button: {
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  loadingState: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  loadingText: {
    fontStyle: 'italic',
  },
  errorState: {
    gap: 10,
  },
  errorText: {
    lineHeight: 20,
  },
  retryButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  retryText: {
    fontWeight: '500',
  },
  commentaryContent: {
    gap: 12,
  },
  commentaryText: {
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  footerText: {},
  refreshText: {
    fontWeight: '500',
  },
});
