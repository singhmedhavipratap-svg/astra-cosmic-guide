import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../theme';
import { useProfile, hasBirthDetails } from '../../lib/profileStore';
import { computeKundli, computePanchang } from '../../lib/astro';
import { jdForNow } from '../../lib/time';
import { askAssistant, isBackendConfigured } from '../../lib/api';

const SUGGESTIONS = [
  'What is my Moon sign?',
  'What is my nakshatra?',
  'Tell me about my Kundli',
  "What is today's panchang?",
  'What is my Sun sign?',
  'What is my ascendant?',
  'Which planets are in my chart?',
  'What does my Rahu-Ketu axis mean?',
  'What is my current dasha?',
  'How does today\'s Moon affect me?',
  'When is a good time for my career?',
  'Will I get a job promotion?',
  'When will I marry?',
  'Is this a good match for marriage?',
  'What does my 7th house say about relationships?',
  'When is a good time to start a business?',
  'Will my finances improve?',
  'What does my 2nd and 11th house say about money?',
  'When should I buy a house?',
  'What does my chart say about health?',
  'When is a good time to travel?',
  'What should I study?',
  'When will I have children?',
  'What is my lucky number and color?',
  'What remedy helps my Saturn?',
  'Which gemstone suits me?',
];

let messageSeq = 0;
function newMessageId(role) {
  messageSeq += 1;
  return `${role}-${messageSeq}`;
}

export default function AssistantScreen() {
  const { profile } = useProfile();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);
  const tz = Number(profile.tz);
  const safeTz = Number.isFinite(tz) ? tz : 5.5;
  const complete = hasBirthDetails(profile);

  const chart = useMemo(() => {
    if (!complete) return null;
    const result = computeKundli({
      date: profile.date,
      time: profile.time,
      tz: profile.tz,
      latitude: profile.latitude,
      longitude: profile.longitude,
    });
    return result.error ? null : result;
  }, [complete, profile.date, profile.time, profile.tz, profile.latitude, profile.longitude]);

  const send = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || busy) return;
    setInput('');
    const userMessage = { id: newMessageId('user'), role: 'user', text };
    const next = [...messages, userMessage];
    setMessages(next);
    setBusy(true);
    const context = {
      chart,
      panchang: computePanchang(jdForNow(safeTz)),
      profile,
    };
    const result = await askAssistant(next.slice(-12), context);
    setMessages((current) => [
      ...current,
      {
        id: newMessageId('assistant'),
        role: 'assistant',
        text: result.reply,
        source: result.source,
        error: result.error,
      },
    ]);
    setBusy(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.brand}>ASTRA</Text>
          <Text style={styles.title}>Ask ASTRA</Text>
          <Text style={styles.status}>
            {isBackendConfigured()
              ? 'Connected to the ASTRA backend.'
              : 'Local guide. Set EXPO_PUBLIC_API_URL to use the live AI assistant.'}
          </Text>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.chat}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (scrollRef.current) scrollRef.current.scrollToEnd({ animated: true });
          }}
        >
          {messages.length === 0 ? (
            <View style={styles.intro}>
              <Text style={styles.introText}>
                Ask about your birth chart, the Moon, your nakshatra or the panchang. Answers stay
                short and grounded in the data on this device.
              </Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map((suggestion) => (
                  <Pressable
                    key={suggestion}
                    onPress={() => send(suggestion)}
                    style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
                    accessibilityRole="button"
                  >
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {messages.map((message) => {
            const isUser = message.role === 'user';
            return (
              <View
                key={message.id}
                style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}
              >
                {!isUser ? (
                  <Text style={styles.bubbleTag}>
                    {message.source === 'server' ? 'ASTRA AI' : 'ASTRA LOCAL GUIDE'}
                  </Text>
                ) : null}
                <Text style={styles.bubbleText}>{message.text}</Text>
                {!isUser && message.error ? (
                  <Text style={styles.bubbleError}>{message.error} Showing the on-device guide.</Text>
                ) : null}
              </View>
            );
          })}

          {busy ? (
            <View style={[styles.bubble, styles.assistantBubble, styles.busyBubble]}>
              <ActivityIndicator size="small" color={COLORS.gold} />
              <Text style={styles.busyText}>Reading the sky…</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask a question…"
            placeholderTextColor={COLORS.faint}
            multiline
            maxLength={800}
            editable={!busy}
          />
          <Pressable
            onPress={() => send()}
            disabled={busy || !input.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={({ pressed }) => [
              styles.sendButton,
              (busy || !input.trim()) && styles.sendDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.night,
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 12,
  },
  brand: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 5,
    marginBottom: 8,
  },
  title: {
    color: COLORS.ink,
    fontSize: 28,
    fontWeight: '700',
  },
  status: {
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 6,
  },
  chat: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  intro: {
    marginTop: 6,
  },
  introText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  suggestions: {
    marginTop: 16,
  },
  suggestion: {
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    backgroundColor: COLORS.goldSoft,
    marginBottom: 9,
  },
  suggestionText: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: '600',
  },
  bubble: {
    maxWidth: '88%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 10,
    borderWidth: 1,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(245, 194, 107, 0.16)',
    borderColor: COLORS.borderGold,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  bubbleTag: {
    color: COLORS.gold,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  bubbleText: {
    color: COLORS.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  bubbleError: {
    color: COLORS.danger,
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 8,
  },
  busyBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  busyText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.nightSoft,
  },
  input: {
    flex: 1,
    color: COLORS.ink,
    fontSize: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 11,
    maxHeight: 110,
  },
  sendButton: {
    backgroundColor: COLORS.gold,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  sendDisabled: {
    opacity: 0.4,
  },
  sendText: {
    color: '#1b1404',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
