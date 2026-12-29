import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL of the ASTRA backend. Set EXPO_PUBLIC_API_URL in .env.
// The AI key stays on the server; the app never holds it.
const RAW_BASE = String(process.env.EXPO_PUBLIC_API_URL || '').trim();
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');
const TOKEN_KEY = 'astra.token';

export function isBackendConfigured() {
  return API_BASE_URL.length > 0;
}

function localGuideReply(messages, context = {}) {
  const last = [...messages].reverse().find((message) => message.role === 'user');
  const text = String(last ? last.text : '').toLowerCase();
  const { chart, panchang, profile } = context;
  const has = (...words) => words.some((word) => text.includes(word));

  if (!text.trim()) {
    return 'Ask me about your birth chart, the Moon, your nakshatra or today\'s panchang.';
  }

  if (has('hello', 'hi ', 'namaste', 'hey') || text.trim() === 'hi') {
    return 'Namaste. I can look at your birth chart and today\'s panchang. Ask about your Moon sign, ascendant, nakshatra or tithi.';
  }

  if (has('panchang', 'tithi', 'yoga', 'karana', 'today')) {
    if (!panchang) return 'Panchang values are not ready yet. Open the Panchang tab to see today\'s sky.';
    return [
      `For today: ${panchang.tithi.label} tithi, ${panchang.nakshatra.name} nakshatra (pada ${panchang.nakshatra.pada}), ${panchang.yoga.name} yoga and ${panchang.karana.name} karana.`,
      'The Moon sits in a sign that colours the mood of the day. These are approximate labels for reflection.',
    ].join('\n\n');
  }

  if (has('moon', 'rashi', 'chandra')) {
    if (!chart || chart.error) {
      return 'Add your birth date, time and place in the Profile screen. Then I can read your Moon sign and nakshatra from your chart.';
    }
    const moon = chart.planets.find((planet) => planet.key === 'moon');
    return `Your Moon (Chandra) is in ${moon.signName} (${moon.signSanskrit}) at ${Math.floor(moon.degree)}°, in the ${ordinal(moon.house)} house. Your janma nakshatra is ${chart.moonNakshatra.name}, pada ${chart.moonNakshatra.pada}.`;
  }

  if (has('nakshatra')) {
    if (chart && !chart.error) {
      return `Your Moon nakshatra is ${chart.moonNakshatra.name}, pada ${chart.moonNakshatra.pada}. Nakshatras are the 27 lunar stations; the birth nakshatra is the one the Moon occupied when you were born.`;
    }
    return 'Add your birth details in Profile to find your janma nakshatra. For the sky now, open the Panchang tab.';
  }

  if (has('ascendant', 'lagna', 'rising')) {
    if (!chart || chart.error) {
      return 'Add your birth date, time and place in Profile to find your ascendant (Lagna). It needs an exact birth time.';
    }
    const asc = chart.ascendant;
    return `Your ascendant (Lagna) is ${asc.sign.name} (${asc.sign.sanskrit}) at ${Math.floor(asc.degree)}°. With whole-sign houses, ${asc.sign.name} is your first house.`;
  }

  if (has('sun sign', 'surya', 'sun')) {
    if (chart && !chart.error) {
      const sun = chart.planets.find((planet) => planet.key === 'sun');
      return `Your Sun (Surya) is in ${sun.signName} (${sun.signSanskrit}) at ${Math.floor(sun.degree)}°, in the ${ordinal(sun.house)} house.`;
    }
    if (panchang) {
      const names = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
      return `Today the Sun is in ${names[panchang.sunSignIndex]} in the sidereal zodiac.`;
    }
    return 'Add your birth details in Profile to read your Sun sign from your chart.';
  }

  if (has('kundli', 'chart', 'planet', 'graha', 'birth')) {
    if (!chart || chart.error) {
      return 'Add your birth date, time and place in Profile. Then open the Kundli tab to see your chart and planets.';
    }
    const lines = chart.planets.map(
      (planet) => `${planet.name}: ${planet.signName} ${Math.floor(planet.degree)}°, house ${planet.house}${planet.retrograde ? ' (retrograde)' : ''}`
    );
    return `Ascendant: ${chart.ascendant.sign.name} at ${Math.floor(chart.ascendant.degree)}°.\n${lines.join('\n')}`;
  }

  if (has('tarot', 'card', 'cards')) {
    return 'Open the Tarot tab to draw three cards for past, present and future. Tarot is a mirror for reflection, not a forecast.';
  }

  if (has('horoscope', 'zodiac', 'daily')) {
    return 'Open the Daily Zodiac screen from Home for a short reflection for each sign, based on the sidereal Sun sign and today\'s Moon sign.';
  }

  const who = profile && profile.name ? `, ${profile.name}` : '';
  return `I can read your birth chart and the sky today${who}. Try asking: "What is my Moon sign?", "What is my nakshatra?" or "What is today's panchang?".\n\nThe full AI assistant answers free-form questions when the ASTRA backend is connected.`;
}

function ordinal(number) {
  const n = Number(number);
  if (!Number.isFinite(n)) return `${number}th`;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const suffix = ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  return `${n}${suffix}`;
}

// Ask the assistant. Uses the ASTRA backend when configured; otherwise, or on
// any network error, falls back to the on-device guide.
// messages: [{ role: 'user' | 'assistant', text }]
export async function askAssistant(messages, context) {
  if (!isBackendConfigured()) {
    return { reply: localGuideReply(messages, context), source: 'local', error: null };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let token = null;
    try {
      token = await AsyncStorage.getItem(TOKEN_KEY);
    } catch {
      token = null;
    }
    const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        messages: messages.map((message) => ({
          role: message.role === 'assistant' ? 'assistant' : 'user',
          content: message.text,
        })),
        context: context ? { profile: publicProfile(context.profile) } : undefined,
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Server answered with status ${response.status}.`);
    const data = await response.json();
    const reply =
      data.reply ||
      data.message ||
      data.content ||
      (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ||
      '';
    if (!String(reply).trim()) throw new Error('The server returned an empty answer.');
    return { reply: String(reply).trim(), source: 'server', error: null };
  } catch (error) {
    const message = error && error.name === 'AbortError'
      ? 'The server took too long to answer.'
      : 'The ASTRA backend is not reachable.';
    return { reply: localGuideReply(messages, context), source: 'local', error: message };
  } finally {
    clearTimeout(timer);
  }
}

function publicProfile(profile) {
  if (!profile) return undefined;
  return {
    name: profile.name,
    date: profile.date,
    time: profile.time,
    place: profile.place,
    latitude: profile.latitude,
    longitude: profile.longitude,
    tz: profile.tz,
  };
}

// --- Pandit ji consult helpers ---

export const DEFAULT_PANDITS = [
  {
    id: 'pandit-ramesh',
    name: 'Pandit Ramesh Sharma',
    specialty: 'Vedic astrology and remedies',
    phone: '+91 98765 43210',
  },
  {
    id: 'pandit-suresh',
    name: 'Pandit Suresh Joshi',
    specialty: 'Kundli and marriage matching',
    phone: '+91 98123 45678',
  },
  {
    id: 'pandit-anil',
    name: 'Pandit Anil Mishra',
    specialty: 'Panchang and muhurat',
    phone: '+91 99887 76655',
  },
];

const CONSULTATIONS_KEY = 'astra.consultations.v1';

function localPanditReply(pandit, messages) {
  const last = [...messages].reverse().find((message) => message.role === 'user');
  const text = String(last ? last.text : '').trim();
  if (!text) {
    return `${pandit.name}: Namaste. Tell me your question and your birth details.`;
  }
  return `${pandit.name}: Thank you. I will study your chart and reply with guidance. For a detailed consult, please book a session.`;
}

export async function fetchPandits() {
  if (!isBackendConfigured()) return DEFAULT_PANDITS;
  try {
    const response = await fetch(`${API_BASE_URL}/api/consult/pandits`);
    if (!response.ok) throw new Error(`Server answered with status ${response.status}.`);
    const data = await response.json();
    return Array.isArray(data.pandits) && data.pandits.length ? data.pandits : DEFAULT_PANDITS;
  } catch {
    return DEFAULT_PANDITS;
  }
}

export async function bookConsult(payload) {
  if (!isBackendConfigured()) {
    const id = `local-${Date.now()}`;
    try {
      const raw = await AsyncStorage.getItem(CONSULTATIONS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({ id, ...payload, createdAt: new Date().toISOString() });
      await AsyncStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(list));
    } catch {
      // Keep the booking in memory only if storage fails.
    }
    return { id, status: 'saved on this device' };
  }

  const response = await fetch(`${API_BASE_URL}/api/consult/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`Server answered with status ${response.status}.`);
  return response.json();
}

export async function askPandit(pandit, messages, context) {
  if (!isBackendConfigured()) {
    return { reply: localPanditReply(pandit, messages), source: 'local', error: null };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let token = null;
    try {
      token = await AsyncStorage.getItem(TOKEN_KEY);
    } catch {
      token = null;
    }
    const response = await fetch(`${API_BASE_URL}/api/consult/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        panditId: pandit.id,
        messages: messages.map((message) => ({
          role: message.role === 'assistant' ? 'assistant' : 'user',
          content: message.text,
        })),
        context: context ? { profile: publicProfile(context.profile) } : undefined,
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Server answered with status ${response.status}.`);
    const data = await response.json();
    const reply =
      data.reply ||
      data.message ||
      data.content ||
      (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ||
      '';
    if (!String(reply).trim()) throw new Error('The server returned an empty answer.');
    return { reply: String(reply).trim(), source: 'server', error: null };
  } catch (error) {
    const message = error && error.name === 'AbortError'
      ? 'The server took too long to answer.'
      : 'The ASTRA backend is not reachable.';
    return { reply: localPanditReply(pandit, messages), source: 'local', error: message };
  } finally {
    clearTimeout(timer);
  }
}
