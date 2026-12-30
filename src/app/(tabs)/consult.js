import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../theme';
import { useProfile } from '../../lib/profileStore';
import {
  DEFAULT_PANDITS,
  askPandit,
  bookConsult,
  fetchPandits,
  isBackendConfigured,
} from '../../lib/api';

const UPI_ID = '721726194022@ybl';

let messageSeq = 0;
function newMessageId(role) {
  messageSeq += 1;
  return `${role}-${messageSeq}`;
}

export default function ConsultScreen() {
  const { profile } = useProfile();
  const [pandits, setPandits] = useState(DEFAULT_PANDITS);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState('list'); // list | book | chat
  const [booking, setBooking] = useState({
    name: profile.name || '',
    phone: '',
    topic: '',
    preferredTime: '',
    fee: 100,
  });
  const [bookingStatus, setBookingStatus] = useState('');
  const [upiLink, setUpiLink] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    fetchPandits()
      .then(setPandits)
      .catch(() => setPandits(DEFAULT_PANDITS));
  }, []);

  const selectedPandit = useMemo(
    () => pandits.find((pandit) => pandit.id === selected) || null,
    [pandits, selected]
  );

  const openBook = (pandit) => {
    setSelected(pandit.id);
    setBookingStatus('');
    setUpiLink('');
    setView('book');
  };

  const openChat = (pandit) => {
    setSelected(pandit.id);
    setMessages([
      {
        id: newMessageId('assistant'),
        role: 'assistant',
        text: `${pandit.name}: Namaste. Ask your question when you are ready.`,
      },
    ]);
    setView('chat');
  };

  const callPandit = (phone) => {
    const number = String(phone || '').replace(/\s/g, '');
    if (!number) return;
    Linking.openURL(`tel:${number}`).catch(() => {});
  };

  const submitBooking = async () => {
    if (!selectedPandit) return;
    if (!booking.name.trim() || !booking.topic.trim()) {
      setBookingStatus('Please enter your name and topic.');
      return;
    }
    const fee = Number(booking.fee);
    if (!Number.isFinite(fee) || fee <= 0) {
      setBookingStatus('Please enter a valid fee (greater than 0).');
      return;
    }
    setBookingBusy(true);
    setBookingStatus('');
    try {
      const result = await bookConsult({
        panditId: selectedPandit.id,
        panditName: selectedPandit.name,
        name: booking.name.trim(),
        phone: booking.phone.trim(),
        topic: booking.topic.trim(),
        preferredTime: booking.preferredTime.trim(),
        fee,
      });
      setBookingStatus(`Booking saved (${result.id || 'done'}). ${result.status || ''}`.trim());
      const link = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(selectedPandit.name)}&am=${fee}&cu=INR&tn=${encodeURIComponent('Consult ' + selectedPandit.name)}`;
      setUpiLink(link);
      setBooking({ name: profile.name || '', phone: '', topic: '', preferredTime: '', fee: 100 });
    } catch (_error) {
      setBookingStatus('Could not save the booking. Please try again.');
    } finally {
      setBookingBusy(false);
    }
  };

  const sendChat = async (rawText) => {
    if (!selectedPandit) return;
    const text = String(rawText ?? input).trim();
    if (!text || chatBusy) return;
    setInput('');
    const userMessage = { id: newMessageId('user'), role: 'user', text };
    const next = [...messages, userMessage];
    setMessages(next);
    setChatBusy(true);
    try {
      const result = await askPandit(selectedPandit, next.slice(-12), { profile });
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
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: newMessageId('assistant'),
          role: 'assistant',
          text: `${selectedPandit.name}: Sorry, I could not reply right now.`,
          error: 'The ASTRA backend is not reachable.',
        },
      ]);
    } finally {
      setChatBusy(false);
    }
  };

  if (view === 'book' && selectedPandit) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <Pressable onPress={() => setView('list')} style={styles.back}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <Text style={styles.brand}>ASTRA</Text>
            <Text style={styles.title}>Book consult</Text>
            <Text style={styles.subtitle}>{selectedPandit.name}</Text>
          </View>
          <ScrollView style={styles.flex} contentContainerStyle={styles.form}>
            <Text style={styles.label}>Your name</Text>
            <TextInput
              style={styles.input}
              value={booking.name}
              onChangeText={(value) => setBooking((b) => ({ ...b, name: value }))}
              placeholder="Name"
              placeholderTextColor={COLORS.faint}
            />
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={booking.phone}
              onChangeText={(value) => setBooking((b) => ({ ...b, phone: value }))}
              placeholder="Phone number"
              placeholderTextColor={COLORS.faint}
              keyboardType="phone-pad"
            />
            <Text style={styles.label}>Topic</Text>
            <TextInput
              style={styles.input}
              value={booking.topic}
              onChangeText={(value) => setBooking((b) => ({ ...b, topic: value }))}
              placeholder="What would you like to discuss?"
              placeholderTextColor={COLORS.faint}
              multiline
            />
            <Text style={styles.label}>Preferred time</Text>
            <TextInput
              style={styles.input}
              value={booking.preferredTime}
              onChangeText={(value) => setBooking((b) => ({ ...b, preferredTime: value }))}
              placeholder="e.g. Tomorrow 6 pm"
              placeholderTextColor={COLORS.faint}
            />
            <Text style={styles.label}>Consultation fee (INR)</Text>
            <TextInput
              style={styles.input}
              value={String(booking.fee)}
              onChangeText={(value) => setBooking((b) => ({ ...b, fee: value }))}
              placeholder="100"
              placeholderTextColor={COLORS.faint}
              keyboardType="numeric"
            />
            {bookingStatus ? <Text style={styles.status}>{bookingStatus}</Text> : null}
            <Pressable
              onPress={submitBooking}
              disabled={bookingBusy}
              style={({ pressed }) => [styles.button, bookingBusy && styles.disabled, pressed && styles.pressed]}
            >
              {bookingBusy ? (
                <ActivityIndicator color="#1b1404" />
              ) : (
                <Text style={styles.buttonText}>Save booking</Text>
              )}
            </Pressable>
            {upiLink ? (
              <>
                <Pressable
                  onPress={() => Linking.openURL(upiLink).catch(() => {})}
                  style={({ pressed }) => [styles.button, styles.upiButton, pressed && styles.pressed]}
                >
                  <Text style={styles.buttonText}>Pay via UPI</Text>
                </Pressable>
                <Image
                  source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}` }}
                  style={styles.qrImage}
                />
                <Text style={styles.scanText}>Scan to pay</Text>
              </>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  if (view === 'chat' && selectedPandit) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <Pressable onPress={() => setView('list')} style={styles.back}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <Text style={styles.brand}>ASTRA</Text>
            <Text style={styles.title}>{selectedPandit.name}</Text>
            <Text style={styles.subtitle}>{selectedPandit.specialty}</Text>
          </View>
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={styles.chat}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((message) => {
              const isUser = message.role === 'user';
              return (
                <View
                  key={message.id}
                  style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}
                >
                  <Text style={styles.bubbleText}>{message.text}</Text>
                  {!isUser && message.error ? (
                    <Text style={styles.bubbleError}>{message.error}</Text>
                  ) : null}
                </View>
              );
            })}
            {chatBusy ? (
              <View style={[styles.bubble, styles.assistantBubble, styles.busyBubble]}>
                <ActivityIndicator size="small" color={COLORS.gold} />
                <Text style={styles.busyText}>Pandit ji is typing…</Text>
              </View>
            ) : null}
          </ScrollView>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Write a message…"
              placeholderTextColor={COLORS.faint}
              multiline
              maxLength={800}
              editable={!chatBusy}
            />
            <Pressable
              onPress={() => sendChat()}
              disabled={chatBusy || !input.trim()}
              style={({ pressed }) => [
                styles.sendButton,
                (chatBusy || !input.trim()) && styles.disabled,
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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.brand}>ASTRA</Text>
          <Text style={styles.title}>Pandit ji consult</Text>
          <Text style={styles.subtitle}>
            {isBackendConfigured()
              ? 'Connected to the ASTRA backend.'
              : 'Offline mode. Bookings and chat are saved on this device.'}
          </Text>
        </View>
        {pandits.map((pandit) => (
          <View key={pandit.id} style={styles.card}>
            <Text style={styles.panditName}>{pandit.name}</Text>
            <Text style={styles.panditSpecialty}>{pandit.specialty}</Text>
            <Text style={styles.panditPhone}>{pandit.phone}</Text>
            <View style={styles.actions}>
              <Pressable
                onPress={() => openChat(pandit)}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              >
                <Text style={styles.actionText}>Chat</Text>
              </Pressable>
              <Pressable
                onPress={() => openBook(pandit)}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              >
                <Text style={styles.actionText}>Book</Text>
              </Pressable>
              <Pressable
                onPress={() => callPandit(pandit.phone)}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              >
                <Text style={styles.actionText}>Call</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.night },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 48 },
  header: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 12 },
  brand: { color: COLORS.gold, fontSize: 12, fontWeight: '700', letterSpacing: 5, marginBottom: 8 },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: '700' },
  subtitle: { color: COLORS.muted, fontSize: 12.5, lineHeight: 18, marginTop: 6 },
  back: { marginBottom: 8 },
  backText: { color: COLORS.gold, fontSize: 14, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  panditName: { color: COLORS.ink, fontSize: 18, fontWeight: '700' },
  panditSpecialty: { color: COLORS.muted, fontSize: 13, marginTop: 4 },
  panditPhone: { color: COLORS.gold, fontSize: 13, marginTop: 6 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionButton: {
    flex: 1,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actionText: { color: COLORS.gold, fontSize: 14, fontWeight: '700' },
  form: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  label: { color: COLORS.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6, marginTop: 10 },
  input: {
    color: COLORS.ink,
    fontSize: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
  },
  status: { color: COLORS.success, fontSize: 13, marginTop: 12 },
  button: { backgroundColor: COLORS.gold, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 16 },
  disabled: { opacity: 0.45 },
  buttonText: { color: '#1b1404', fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.75 },
  upiButton: { backgroundColor: '#0b6', marginTop: 8 },
  qrImage: { width: 200, height: 200, alignSelf: 'center', marginTop: 12 },
  scanText: { color: COLORS.muted, fontSize: 12, textAlign: 'center', marginTop: 4 },
  chat: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  bubble: { maxWidth: '88%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 10, borderWidth: 1 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: 'rgba(245, 194, 107, 0.16)', borderColor: COLORS.borderGold, borderBottomRightRadius: 4 },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: COLORS.surface, borderColor: COLORS.border, borderBottomLeftRadius: 4 },
  bubbleText: { color: COLORS.ink, fontSize: 15, lineHeight: 22 },
  bubbleError: { color: COLORS.danger, fontSize: 11.5, lineHeight: 16, marginTop: 8 },
  busyBubble: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  busyText: { color: COLORS.muted, fontSize: 13 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.nightSoft },
  sendButton: { backgroundColor: COLORS.gold, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18 },
  sendText: { color: '#1b1404', fontSize: 15, fontWeight: '700' },
});