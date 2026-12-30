const PANDIT_PHONE = '+91 72172 61940';
const DEFAULT_PANDITS = [
  { id: 'pandit-ramesh', name: 'Pandit Ramesh Sharma', specialty: 'Vedic astrology and remedies', phone: PANDIT_PHONE },
  { id: 'pandit-suresh', name: 'Pandit Suresh Joshi', specialty: 'Kundli and marriage matching', phone: PANDIT_PHONE },
  { id: 'pandit-anil', name: 'Pandit Anil Mishra', specialty: 'Panchang and muhurat', phone: PANDIT_PHONE },
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
}

function ordinal(n) {
  const m = n % 100;
  if (m >= 11 && m <= 13) return n + 'th';
  const s = ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  return n + s;
}

function localGuideReply(text, profile) {
  const t = String(text || '').toLowerCase();
  const name = profile && profile.name ? ', ' + profile.name : '';
  if (!t.trim()) return 'Ask me about your birth chart, the Moon, your nakshatra or today\'s panchang.';
  if (t.includes('hello') || t.includes('hi') || t.includes('namaste') || t === 'hi') {
    return 'Namaste. I can look at your birth chart and today\'s panchang. Ask about your Moon sign, ascendant, nakshatra or tithi.';
  }
  if (t.includes('panchang') || t.includes('tithi') || t.includes('today')) {
    return 'Open the Panchang tab on your phone for today\'s tithi, nakshatra, yoga and karana.';
  }
  if (t.includes('moon') || t.includes('rashi') || t.includes('chandra')) {
    if (profile && profile.date) {
      return 'Your birth details are saved' + name + '. Open the Kundli tab to read your Moon sign and nakshatra from your chart.';
    }
    return 'Add your birth date, time and place in Profile. Then I can read your Moon sign and nakshatra from your chart.';
  }
  if (t.includes('nakshatra')) {
    if (profile && profile.date) return 'Open the Kundli tab to see your janma nakshatra and pada' + name + '.';
    return 'Add your birth details in Profile to find your janma nakshatra.';
  }
  if (t.includes('ascendant') || t.includes('lagna') || t.includes('rising')) {
    if (profile && profile.date) return 'Open the Kundli tab to see your ascendant (Lagna)' + name + '. It needs an exact birth time.';
    return 'Add your birth date, time and place in Profile to find your ascendant (Lagna).';
  }
  if (t.includes('sun') || t.includes('surya')) {
    if (profile && profile.date) return 'Open the Kundli tab to read your Sun sign from your chart' + name + '.';
    return 'Add your birth details in Profile to read your Sun sign from your chart.';
  }
  if (t.includes('kundli') || t.includes('chart') || t.includes('planet') || t.includes('graha') || t.includes('birth')) {
    if (profile && profile.date) return 'Open the Kundli tab to see your chart and planets' + name + '.';
    return 'Add your birth date, time and place in Profile. Then open the Kundli tab to see your chart and planets.';
  }
  if (t.includes('tarot') || t.includes('card')) {
    return 'Open the Tarot tab to draw three cards for past, present and future.';
  }
  if (t.includes('horoscope') || t.includes('zodiac') || t.includes('daily')) {
    return 'Open the Daily Zodiac screen from Home for a short reflection for each sign.';
  }
  return 'I can read your birth chart and the sky today' + name + '. Try: "What is my Moon sign?", "What is my nakshatra?" or "What is today\'s panchang?".';
}

function panditReply(pandit, text, profile) {
  const t = String(text || '').trim();
  const name = profile && profile.name ? profile.name : 'friend';
  if (!t) return pandit.name + ': Namaste. Tell me your question and your birth details.';
  const lower = t.toLowerCase();
  if (lower.includes('daily') || lower.includes('today') || lower.includes('reading')) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const d = new Date();
    return pandit.name + ': Namaste ' + name + '. Today is ' + days[d.getDay()] + '. The Moon\'s energy favors steady, thoughtful action. Read your panchang on the Panchang tab and avoid major new starts during Rahu Kaal. For a personal reading, share your birth date, time and place.';
  }
  if (lower.includes('career') || lower.includes('job') || lower.includes('work')) {
    return pandit.name + ': For career questions I study your 10th house and Saturn. Share your birth details and I will guide you. A good muhurat for new work is after checking today\'s panchang.';
  }
  if (lower.includes('marriage') || lower.includes('wedding') || lower.includes('spouse')) {
    return pandit.name + ': Marriage timing depends on your 7th house and Venus. Share your birth details for a detailed match. Book a session for a full kundli matching.';
  }
  if (lower.includes('health')) {
    return pandit.name + ': Health is read from the 6th house and the Moon. Keep a regular routine and consult a doctor for any concern. Share your birth details for a fuller view.';
  }
  if (lower.includes('money') || lower.includes('finance') || lower.includes('wealth')) {
    return pandit.name + ': Wealth is read from the 2nd and 11th houses and Jupiter. Share your birth details and I will suggest a remedy.';
  }
  return pandit.name + ': Thank you, ' + name + '. I will study your chart and reply with guidance. For a detailed consult, please book a session. Share your birth date, time and place for a personal reading.';
}

async function aiChatReply(messages, profile, env) {
  const apiKey = env && env.GROQ_API_KEY;
  if (!apiKey) {
    console.log('Groq key missing: falling back to canned reply');
  }
  if (apiKey) {
    try {
      const groqMessages = [
        { role: 'system', content: 'You are ASTRA, a Vedic astrology guide. Answer helpfully and concisely in simple English. Use the user birth details and context when provided.' },
        ...messages.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      ];
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + apiKey,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: groqMessages,
          max_tokens: 512,
          temperature: 0.7,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        if (reply && String(reply).trim()) return String(reply).trim();
      } else {
        console.log('Groq API failed with status ' + response.status + ': falling back to canned reply');
      }
    } catch (e) {
      console.log('Groq API error: ' + (e && e.message ? e.message : e) + ': falling back to canned reply');
    }
  }
  const last = [...messages].reverse().find((m) => m.role === 'user');
  return localGuideReply(last ? last.content : '', profile);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      });
    }

    if (path === '/api/consult/pandits' && request.method === 'GET') {
      return json({ pandits: DEFAULT_PANDITS });
    }

    if (path === '/api/consult/bookings' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch { body = {}; }
      const id = 'srv-' + Date.now();
      return json({ id, status: 'saved on server' });
    }

    if (path === '/api/consult/chat' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch { body = {}; }
      const pandit = DEFAULT_PANDITS.find((p) => p.id === body.panditId) || DEFAULT_PANDITS[0];
      const messages = Array.isArray(body.messages) ? body.messages : [];
      const reply = panditReply(pandit, messages.length ? messages[messages.length - 1].content : '', body.context && body.context.profile);
      return json({ reply, source: 'server' });
    }

    if (path === '/api/ai/chat' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch { body = {} }
      const messages = Array.isArray(body.messages) ? body.messages : [];
      const reply = await aiChatReply(messages, body.context && body.context.profile, env);
      return json({ reply, source: 'server' });
    }

    return env.ASSETS.fetch(request);
  },
};
