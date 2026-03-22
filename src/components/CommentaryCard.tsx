import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { generateCommentary, sendFollowUp, ChatMessage } from '@/api/openai';
import { StockFinancials, Commentary } from '@/types/stock';
import { formatDate } from '@/utils/formatters';
import { buildAnalysisPrompt } from '@/utils/promptBuilder';

interface CommentaryCardProps {
  financials: StockFinancials;
}

export function CommentaryCard({ financials }: CommentaryCardProps) {
  const { colors, typography } = useTheme();

  const [commentary, setCommentary] = useState<Commentary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chat state
  const [systemPrompt, setSystemPrompt] = useState('');
  const [initialUserPrompt, setInitialUserPrompt] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const scrollRef = useRef<ScrollView>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateCommentary(financials);
      setCommentary(result);

      const promptJson = buildAnalysisPrompt(financials);
      const { system, user } = JSON.parse(promptJson);
      setSystemPrompt(system);
      setInitialUserPrompt(user);
      setChatMessages([{ role: 'assistant', content: result.text }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yorum oluşturulurken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isSending) return;

    setInputText('');
    setChatError(null);

    const updated: ChatMessage[] = [
      ...chatMessages,
      { role: 'user', content: text },
    ];
    setChatMessages(updated);
    setIsSending(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const messagesForAPI: ChatMessage[] = [
        { role: 'user', content: initialUserPrompt },
        ...updated,
      ];
      const reply = await sendFollowUp(systemPrompt, messagesForAPI);
      const withReply: ChatMessage[] = [...updated, { role: 'assistant', content: reply }];
      setChatMessages(withReply);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Mesaj gönderilemedi');
      // Kullanıcı mesajını geri koy
      setChatMessages(chatMessages);
      setInputText(text);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontSize: typography.xs }]}>
        YAPAY ZEKA YORUMU
      </Text>

      {/* Başlangıç durumu */}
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
            <Text style={[styles.buttonText, { fontSize: typography.sm }]}>Yorumla</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Yükleniyor */}
      {isLoading && (
        <View style={styles.loadingState}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary, fontSize: typography.sm }]}>
            Analiz ediliyor...
          </Text>
        </View>
      )}

      {/* Hata */}
      {error && !commentary && (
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

      {/* Yorum + Chat */}
      {commentary && (
        <View style={styles.commentaryContent}>
          {/* Mesaj geçmişi */}
          <ScrollView
            ref={scrollRef}
            style={styles.chatScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {chatMessages.map((msg, idx) => (
              <View
                key={idx}
                style={[
                  styles.bubble,
                  msg.role === 'user'
                    ? [styles.userBubble, { backgroundColor: colors.primary }]
                    : [styles.assistantBubble, { backgroundColor: colors.background, borderColor: colors.cardBorder }],
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    {
                      color: msg.role === 'user' ? '#ffffff' : colors.text,
                      fontSize: typography.sm,
                    },
                  ]}
                >
                  {msg.content}
                </Text>
              </View>
            ))}

            {isSending && (
              <View style={[styles.bubble, styles.assistantBubble, { backgroundColor: colors.background, borderColor: colors.cardBorder }]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            )}
          </ScrollView>

          {/* Chat hatası */}
          {chatError && (
            <Text style={[styles.chatErrorText, { color: colors.negative, fontSize: typography.xs }]}>
              {chatError}
            </Text>
          )}

          {/* Input */}
          <View style={[styles.inputRow, { borderTopColor: colors.divider }]}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.cardBorder,
                  color: colors.text,
                  fontSize: typography.sm,
                },
              ]}
              placeholder="Soru sor..."
              placeholderTextColor={colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              editable={!isSending}
              multiline={false}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                {
                  backgroundColor: inputText.trim() && !isSending ? colors.primary : colors.skeleton,
                },
              ]}
              onPress={handleSend}
              disabled={!inputText.trim() || isSending}
              activeOpacity={0.8}
            >
              <Text style={[styles.sendText, { fontSize: typography.sm }]}>↑</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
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
  chatScroll: {
    maxHeight: 500,
  },
  bubble: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    lineHeight: 20,
  },
  chatErrorText: {
    marginTop: -4,
    lineHeight: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 38,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: {
    color: '#ffffff',
    fontWeight: '700',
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
