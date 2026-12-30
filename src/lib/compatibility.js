// Simplified Ashtakoot-style Kundli Milan (compatibility) scoring.
// Returns a total out of 36 plus per-factor scores and a short verdict.
// This is an approximate, reflective guide, not a professional reading.

import { SIGNS } from './astro';

const SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];

// Gana per nakshatra index (0-26): 0 = Deva, 1 = Manushya, 2 = Rakshasa.
const GANA = [
  0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0,
];

// Nadi per nakshatra index (0-26): 0 = Aadi, 1 = Madhya, 2 = Antya.
const NADI = [
  0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2,
];

// Yoni (animal) per nakshatra index (0-26).
const YONI = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat',
  'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer', 'Dog',
  'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant',
];

// Enemy yoni pairs.
const YONI_ENEMIES = {
  Horse: ['Buffalo', 'Elephant'],
  Elephant: ['Lion', 'Horse'],
  Sheep: ['Monkey'],
  Serpent: ['Mongoose'],
  Dog: ['Deer', 'Hare'],
  Cat: ['Rat'],
  Rat: ['Cat'],
  Cow: ['Tiger'],
  Buffalo: ['Tiger', 'Horse'],
  Tiger: ['Cow', 'Buffalo'],
  Deer: ['Dog'],
  Monkey: ['Sheep', 'Goose'],
  Mongoose: ['Serpent'],
  Lion: ['Elephant'],
};

// Varna (caste) by Moon sign index: 0 Brahmin(water), 1 Kshatriya(fire), 2 Vaishya(earth), 3 Shudra(air).
const VARNA = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0];

// Friendships between sign lords.
const FRIENDS = {
  Sun: ['Moon', 'Mars', 'Jupiter'],
  Moon: ['Sun', 'Mercury'],
  Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'],
  Jupiter: ['Sun', 'Moon', 'Mars'],
  Venus: ['Mercury', 'Saturn'],
  Saturn: ['Mercury', 'Venus'],
};
const ENEMIES = {
  Sun: ['Venus', 'Saturn'],
  Moon: [],
  Mars: ['Mercury'],
  Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'],
  Venus: ['Sun', 'Moon'],
  Saturn: ['Sun', 'Moon', 'Mars'],
};

function relation(a, b) {
  if (a === b) return 'same';
  if ((FRIENDS[a] || []).includes(b) && (FRIENDS[b] || []).includes(a)) return 'mutual';
  if ((FRIENDS[a] || []).includes(b) || (FRIENDS[b] || []).includes(a)) return 'one';
  if ((ENEMIES[a] || []).includes(b) || (ENEMIES[b] || []).includes(a)) return 'enemy';
  return 'neutral';
}

function ganaScore(g1, g2) {
  if (g1 === g2) return 6;
  if ((g1 === 0 && g2 === 1) || (g1 === 1 && g2 === 0)) return 5;
  if ((g1 === 0 && g2 === 2) || (g1 === 2 && g2 === 0)) return 1;
  return 0;
}

function nadiScore(n1, n2) {
  return n1 === n2 ? 0 : 8;
}

function yoniScore(y1, y2) {
  if (y1 === y2) return 4;
  if ((YONI_ENEMIES[y1] || []).includes(y2)) return 0;
  return 2;
}

function grahaMaitriScore(lord1, lord2) {
  if (lord1 === lord2) return 5;
  const r = relation(lord1, lord2);
  if (r === 'mutual') return 5;
  if (r === 'one') return 4;
  if (r === 'neutral') return 3;
  if (r === 'enemy') return 0;
  return 0;
}

function bhakootScore(m1, m2) {
  const d = ((m2 - m1 + 12) % 12) + 1;
  // Favorable distances: 1, 3, 4, 10, 11.
  if ([1, 3, 4, 10, 11].includes(d)) return 7;
  return 0;
}

function taraScore(n1, n2) {
  const d = ((n2 - n1 + 27) % 27) + 1;
  const r = d % 9;
  if ([1, 2, 4, 6, 8, 0].includes(r)) return 3;
  return 0;
}

function vashyaScore(s1, s2) {
  if (s1 === s2) return 2;
  if (SIGNS[s1].element === SIGNS[s2].element) return 1;
  return 0;
}

function varnaScore(v1, v2) {
  return v1 === v2 ? 1 : 0;
}

export function computeMilan(chart1, chart2) {
  const moon1 = chart1.planets.find((p) => p.key === 'moon');
  const moon2 = chart2.planets.find((p) => p.key === 'moon');
  const m1 = moon1.signIndex;
  const m2 = moon2.signIndex;
  const nak1 = chart1.moonNakshatra.index;
  const nak2 = chart2.moonNakshatra.index;

  const factors = [
    { name: 'Varna', max: 1, score: varnaScore(VARNA[m1], VARNA[m2]), note: 'Caste harmony of the Moon signs.' },
    { name: 'Vashya', max: 2, score: vashyaScore(m1, m2), note: 'Mutual control and adaptability.' },
    { name: 'Tara', max: 3, score: taraScore(nak1, nak2), note: 'Nakshatra star compatibility.' },
    { name: 'Yoni', max: 4, score: yoniScore(YONI[nak1], YONI[nak2]), note: 'Temperament and intimacy.' },
    { name: 'Graha Maitri', max: 5, score: grahaMaitriScore(SIGN_LORD[m1], SIGN_LORD[m2]), note: 'Friendship of the Moon-sign lords.' },
    { name: 'Gana', max: 6, score: ganaScore(GANA[nak1], GANA[nak2]), note: 'Nature: Deva, Manushya or Rakshasa.' },
    { name: 'Bhakoot', max: 7, score: bhakootScore(m1, m2), note: 'Moon-sign distance and family harmony.' },
    { name: 'Nadi', max: 8, score: nadiScore(NADI[nak1], NADI[nak2]), note: 'Health and progeny (different nadi is better).' },
  ];

  const total = factors.reduce((sum, f) => sum + f.score, 0);
  const max = factors.reduce((sum, f) => sum + f.max, 0);

  let verdict = 'Low match';
  if (total >= 28) verdict = 'Excellent match';
  else if (total >= 21) verdict = 'Good match';
  else if (total >= 14) verdict = 'Average match';

  return { factors, total, max, verdict };
}
