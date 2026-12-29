// Vedic (sidereal) sun signs, in the same order as SIGNS in src/lib/astro.js.
// Date ranges are approximate and follow the sidereal zodiac.

export const ZODIAC = [
  {
    id: 'aries',
    name: 'Aries',
    sanskrit: 'Mesha',
    symbol: '♈',
    element: 'Fire',
    ruler: 'Mars',
    dates: 'Apr 14 – May 14',
    themes: ['courage', 'initiative', 'focus', 'patience', 'rest', 'candor'],
    reflections: [
      'Start the small thing you keep postponing, then let it be enough for today.',
      'Energy is useful only when it has a direction. Pick one and protect it.',
      'A short pause is not a delay. It keeps your fire steady.',
      'Say what you mean plainly. Clear words save everyone time.',
      'Move your body before you ask your mind to settle.',
    ],
  },
  {
    id: 'taurus',
    name: 'Taurus',
    sanskrit: 'Vrishabha',
    symbol: '♉',
    element: 'Earth',
    ruler: 'Venus',
    dates: 'May 15 – Jun 14',
    themes: ['steadiness', 'comfort', 'simplicity', 'change', 'worth', 'care'],
    reflections: [
      'Slow is steady. Finish one thing fully before you add another.',
      'Notice what already feels like enough today.',
      'Comfort is a good base. Do not let it become a cage.',
      'Small changes kept up for weeks beat big changes kept up for days.',
      'Give your attention to what you truly value, not only to what is easy.',
    ],
  },
  {
    id: 'gemini',
    name: 'Gemini',
    sanskrit: 'Mithuna',
    symbol: '♊',
    element: 'Air',
    ruler: 'Mercury',
    dates: 'Jun 15 – Jul 15',
    themes: ['curiosity', 'listening', 'clarity', 'stillness', 'play', 'focus'],
    reflections: [
      'Ask one more question before you decide what someone means.',
      'Your mind is quick. Give it one idea to sit with for a while.',
      'Write the thought down. Paper holds what the mind drops.',
      'Change is easier with a little routine under it.',
      'Say it simply. The clearest version is usually the kindest.',
    ],
  },
  {
    id: 'cancer',
    name: 'Cancer',
    sanskrit: 'Karka',
    symbol: '♋',
    element: 'Water',
    ruler: 'Moon',
    dates: 'Jul 16 – Aug 16',
    themes: ['care', 'feeling', 'home', 'boundaries', 'memory', 'softness'],
    reflections: [
      'Feelings want to be heard, not always solved. Let them speak.',
      'A boundary can be gentle and still be real.',
      'Make one corner of your space calm today.',
      'Care for others starts with a filled cup. Rest is allowed.',
      'Old memories visit for a reason. Take the lesson and leave the weight.',
    ],
  },
  {
    id: 'leo',
    name: 'Leo',
    sanskrit: 'Simha',
    symbol: '♌',
    element: 'Fire',
    ruler: 'Sun',
    dates: 'Aug 17 – Sep 16',
    themes: ['warmth', 'pride', 'generosity', 'humility', 'play', 'courage'],
    reflections: [
      'Let your warmth show without waiting for applause.',
      'Real confidence has no need to compare itself with others.',
      'Share the credit. It makes the win bigger.',
      'Create something today for the joy of making it.',
      'Stand in the light, then make room for someone else.',
    ],
  },
  {
    id: 'virgo',
    name: 'Virgo',
    sanskrit: 'Kanya',
    symbol: '♍',
    element: 'Earth',
    ruler: 'Mercury',
    dates: 'Sep 17 – Oct 16',
    themes: ['care', 'order', 'practicality', 'kindness', 'rest', 'progress'],
    reflections: [
      'Done and useful beats perfect and unfinished.',
      'Organize one small thing. Order in one place settles the rest.',
      'Speak to yourself as kindly as you would to a friend.',
      'Help without being asked once today.',
      'Notice how far you have come, not only what is left.',
    ],
  },
  {
    id: 'libra',
    name: 'Libra',
    sanskrit: 'Tula',
    symbol: '♎',
    element: 'Air',
    ruler: 'Venus',
    dates: 'Oct 17 – Nov 15',
    themes: ['balance', 'harmony', 'honesty', 'choice', 'beauty', 'self-respect'],
    reflections: [
      'Peace is not the same as avoiding the hard sentence.',
      'A fair choice starts with knowing what you want.',
      'Add one small piece of beauty to your day.',
      'You can be kind and still say no.',
      'Look at both sides, then pick one. Waiting is also a choice.',
    ],
  },
  {
    id: 'scorpio',
    name: 'Scorpio',
    sanskrit: 'Vrishchika',
    symbol: '♏',
    element: 'Water',
    ruler: 'Mars',
    dates: 'Nov 16 – Dec 15',
    themes: ['depth', 'truth', 'trust', 'release', 'focus', 'renewal'],
    reflections: [
      'Look under the surface, but come back up for air.',
      'Trust is built in small, honest moments.',
      'What you keep gripping cannot heal. Loosen your hold a little.',
      'Your focus is a gift. Point it at something that gives back.',
      'Endings clear space for what comes next.',
    ],
  },
  {
    id: 'sagittarius',
    name: 'Sagittarius',
    sanskrit: 'Dhanu',
    symbol: '♐',
    element: 'Fire',
    ruler: 'Jupiter',
    dates: 'Dec 16 – Jan 13',
    themes: ['optimism', 'growth', 'honesty', 'grounding', 'wonder', 'patience'],
    reflections: [
      'Say the true thing with care, not only with speed.',
      'Growth needs both a wide view and a next small step.',
      'Learn one new thing today, however small.',
      'Hope is a practice. Do one thing that feeds it.',
      'Aim your arrow, then trust the work you have done.',
    ],
  },
  {
    id: 'capricorn',
    name: 'Capricorn',
    sanskrit: 'Makara',
    symbol: '♑',
    element: 'Earth',
    ruler: 'Saturn',
    dates: 'Jan 14 – Feb 12',
    themes: ['discipline', 'patience', 'responsibility', 'rest', 'climb', 'worth'],
    reflections: [
      'Climb steadily. You do not need to climb all day.',
      'Rest is part of the plan, not a break from it.',
      'Do the next right thing, not every right thing at once.',
      'Ask for help. That is also a mature move.',
      'Your effort counts even when no one sees it yet.',
    ],
  },
  {
    id: 'aquarius',
    name: 'Aquarius',
    sanskrit: 'Kumbha',
    symbol: '♒',
    element: 'Air',
    ruler: 'Saturn',
    dates: 'Feb 13 – Mar 13',
    themes: ['freedom', 'ideas', 'community', 'heart', 'invention', 'presence'],
    reflections: [
      'Let your ideas meet real people today.',
      'Distance keeps you fair. Warmth keeps you close.',
      'Try the new way, but keep what already works.',
      'Listen to one person fully without planning your reply.',
      'Be here now. The future can wait an hour.',
    ],
  },
  {
    id: 'pisces',
    name: 'Pisces',
    sanskrit: 'Meena',
    symbol: '♓',
    element: 'Water',
    ruler: 'Jupiter',
    dates: 'Mar 14 – Apr 13',
    themes: ['compassion', 'imagination', 'dream', 'boundaries', 'faith', 'softness'],
    reflections: [
      'Your imagination is a resource. Give it a quiet hour.',
      'Compassion for others is kind. Compassion for yourself is needed.',
      'Write the dream down and give it one real step.',
      'Let the feeling pass through you without becoming the whole sky.',
      'Trust slowly and wisely. Kindness can still be clear.',
    ],
  },
];

function hashString(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 1000003;
  }
  return hash;
}

// Same sign and date gives the same line, so the reflection is stable all day.
export function dailyReflection(signIndex, dateKey) {
  const sign = ZODIAC[signIndex];
  if (!sign) return null;
  const seed = hashString(`${sign.id}:${dateKey}`);
  return {
    sign,
    theme: sign.themes[seed % sign.themes.length],
    line: sign.reflections[Math.floor(seed / 7) % sign.reflections.length],
  };
}
