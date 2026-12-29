// The 22 Major Arcana, upright meanings only for now.
// Each card gives three keywords and one line of reflection.
export const TAROT_CARDS = [
  { numeral: '0', name: 'The Fool', keywords: ['beginnings', 'trust', 'openness'], meaning: 'A new start asks for curiosity more than a plan.' },
  { numeral: 'I', name: 'The Magician', keywords: ['skill', 'focus', 'will'], meaning: 'You have the tools. Pick one and use it.' },
  { numeral: 'II', name: 'The High Priestess', keywords: ['intuition', 'silence', 'secrets'], meaning: 'The answer is quieter than the question. Listen.' },
  { numeral: 'III', name: 'The Empress', keywords: ['care', 'growth', 'comfort'], meaning: 'Give what you are growing the time it needs.' },
  { numeral: 'IV', name: 'The Emperor', keywords: ['structure', 'order', 'authority'], meaning: 'A clear boundary makes room for what matters.' },
  { numeral: 'V', name: 'The Hierophant', keywords: ['tradition', 'guidance', 'learning'], meaning: 'Sometimes the old way is still the wise way.' },
  { numeral: 'VI', name: 'The Lovers', keywords: ['choice', 'values', 'connection'], meaning: 'Choose what matches the person you want to be.' },
  { numeral: 'VII', name: 'The Chariot', keywords: ['direction', 'drive', 'control'], meaning: 'Hold the reins gently and keep moving.' },
  { numeral: 'VIII', name: 'Strength', keywords: ['courage', 'patience', 'softness'], meaning: 'Gentleness is not the opposite of strength.' },
  { numeral: 'IX', name: 'The Hermit', keywords: ['solitude', 'reflection', 'search'], meaning: 'Step back long enough to hear yourself.' },
  { numeral: 'X', name: 'Wheel of Fortune', keywords: ['cycles', 'change', 'chance'], meaning: 'Some of it is not yours to control. Let it turn.' },
  { numeral: 'XI', name: 'Justice', keywords: ['balance', 'honesty', 'cause'], meaning: 'Look at the facts without flinching.' },
  { numeral: 'XII', name: 'The Hanged Man', keywords: ['pause', 'perspective', 'release'], meaning: 'Waiting is also a choice. What do you see from here?' },
  { numeral: 'XIII', name: 'Death', keywords: ['endings', 'change', 'letting go'], meaning: 'Something is closing. Let it close cleanly.' },
  { numeral: 'XIV', name: 'Temperance', keywords: ['balance', 'patience', 'measure'], meaning: 'A little at a time, mixed with care.' },
  { numeral: 'XV', name: 'The Devil', keywords: ['attachment', 'habit', 'temptation'], meaning: 'Name the thing that holds you. Naming loosens it.' },
  { numeral: 'XVI', name: 'The Tower', keywords: ['upheaval', 'truth', 'clearing'], meaning: 'What breaks now was asking to be rebuilt.' },
  { numeral: 'XVII', name: 'The Star', keywords: ['hope', 'healing', 'calm'], meaning: 'After the storm, look up. Hope is allowed.' },
  { numeral: 'XVIII', name: 'The Moon', keywords: ['imagination', 'doubt', 'dream'], meaning: 'Not everything you fear is a warning.' },
  { numeral: 'XIX', name: 'The Sun', keywords: ['joy', 'clarity', 'warmth'], meaning: 'Let the good thing be simple and bright.' },
  { numeral: 'XX', name: 'Judgement', keywords: ['awakening', 'reckoning', 'call'], meaning: 'Something is calling. Answer honestly.' },
  { numeral: 'XXI', name: 'The World', keywords: ['completion', 'wholeness', 'return'], meaning: 'A circle closes. Notice how far you have come.' },
];

// Draw three different cards, face down and in random order.
export function drawThree() {
  const deck = [...TAROT_CARDS];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, 3).map((card) => ({ card, revealed: false }));
}
