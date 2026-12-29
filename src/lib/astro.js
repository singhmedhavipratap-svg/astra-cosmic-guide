// Approximate Vedic astrology engine.
//
// Planet positions use low-precision Keplerian orbital elements with the main
// perturbation terms (Paul Schlyter's method). The Lahiri ayanamsa is linear.
// Rahu is the mean lunar node. Ketu is opposite Rahu. Houses are whole-sign:
// house 1 is the sign of the ascendant.
//
// Accuracy is good enough for sign, house and nakshatra labels, but this is
// not a replacement for a Swiss Ephemeris library. Do not use it for precise
// predictions or Muhurat timing.

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

export const SIGNS = [
  { name: 'Aries', sanskrit: 'Mesha', symbol: '♈', short: 'Ari', element: 'Fire', ruler: 'Mars' },
  { name: 'Taurus', sanskrit: 'Vrishabha', symbol: '♉', short: 'Tau', element: 'Earth', ruler: 'Venus' },
  { name: 'Gemini', sanskrit: 'Mithuna', symbol: '♊', short: 'Gem', element: 'Air', ruler: 'Mercury' },
  { name: 'Cancer', sanskrit: 'Karka', symbol: '♋', short: 'Can', element: 'Water', ruler: 'Moon' },
  { name: 'Leo', sanskrit: 'Simha', symbol: '♌', short: 'Leo', element: 'Fire', ruler: 'Sun' },
  { name: 'Virgo', sanskrit: 'Kanya', symbol: '♍', short: 'Vir', element: 'Earth', ruler: 'Mercury' },
  { name: 'Libra', sanskrit: 'Tula', symbol: '♎', short: 'Lib', element: 'Air', ruler: 'Venus' },
  { name: 'Scorpio', sanskrit: 'Vrishchika', symbol: '♏', short: 'Sco', element: 'Water', ruler: 'Mars' },
  { name: 'Sagittarius', sanskrit: 'Dhanu', symbol: '♐', short: 'Sag', element: 'Fire', ruler: 'Jupiter' },
  { name: 'Capricorn', sanskrit: 'Makara', symbol: '♑', short: 'Cap', element: 'Earth', ruler: 'Saturn' },
  { name: 'Aquarius', sanskrit: 'Kumbha', symbol: '♒', short: 'Aqu', element: 'Air', ruler: 'Saturn' },
  { name: 'Pisces', sanskrit: 'Meena', symbol: '♓', short: 'Pis', element: 'Water', ruler: 'Jupiter' },
];

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

export const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
  'Sukarman', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva',
  'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla',
  'Brahma', 'Indra', 'Vaidhriti',
];

export const KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaji', 'Vanija', 'Vishti'];

export const WEEKDAYS = [
  { name: 'Sunday', sanskrit: 'Ravivara' },
  { name: 'Monday', sanskrit: 'Somavara' },
  { name: 'Tuesday', sanskrit: 'Mangalavara' },
  { name: 'Wednesday', sanskrit: 'Budhavara' },
  { name: 'Thursday', sanskrit: 'Guruvara' },
  { name: 'Friday', sanskrit: 'Shukravara' },
  { name: 'Saturday', sanskrit: 'Shanivara' },
];

export const PLANET_META = {
  sun: { name: 'Sun', sanskrit: 'Surya', short: 'Su' },
  moon: { name: 'Moon', sanskrit: 'Chandra', short: 'Mo' },
  mars: { name: 'Mars', sanskrit: 'Mangala', short: 'Ma' },
  mercury: { name: 'Mercury', sanskrit: 'Budha', short: 'Me' },
  jupiter: { name: 'Jupiter', sanskrit: 'Guru', short: 'Ju' },
  venus: { name: 'Venus', sanskrit: 'Shukra', short: 'Ve' },
  saturn: { name: 'Saturn', sanskrit: 'Shani', short: 'Sa' },
  rahu: { name: 'Rahu', sanskrit: 'Rahu', short: 'Ra' },
  ketu: { name: 'Ketu', sanskrit: 'Ketu', short: 'Ke' },
};

function norm360(value) {
  const result = value % 360;
  return result < 0 ? result + 360 : result;
}

function sinDeg(deg) {
  return Math.sin(deg * DEG);
}

function cosDeg(deg) {
  return Math.cos(deg * DEG);
}

function tanDeg(deg) {
  return Math.tan(deg * DEG);
}

// Sun, Moon and planets: days since 2000 Jan 0.0 (JD 2451543.5).
const J2000_OFFSET = 2451543.5;
const J2000_JD = 2451545.0;

// Julian Day for a UTC calendar date. dayFloat can hold the time fraction.
export function julianDay(year, month, dayFloat) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dayFloat + b - 1524.5;
}

// Julian Day for a local date and time at a fixed UTC offset in hours.
export function toJulianDayUTC(year, month, day, hour, minute, tzHours) {
  const utcHours = hour + minute / 60 - tzHours;
  return julianDay(year, month, day + utcHours / 24);
}

// Validate "YYYY-MM-DD" and "HH:MM" (24-hour) strings.
export function parseDateTimeInput(dateStr, timeStr) {
  const dm = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(dateStr || '').trim());
  if (!dm) return { error: 'Enter the date as YYYY-MM-DD, for example 1995-08-15.' };
  const year = Number(dm[1]);
  const month = Number(dm[2]);
  const day = Number(dm[3]);
  if (year < 1800 || year > 2200) return { error: 'Year must be between 1800 and 2200.' };
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return { error: 'That date does not exist. Check the day and month.' };
  }
  const tm = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || '').trim());
  if (!tm) return { error: 'Enter the time as HH:MM in 24-hour form, for example 14:30.' };
  const hour = Number(tm[1]);
  const minute = Number(tm[2]);
  if (hour > 23 || minute > 59) return { error: 'That time is not valid. Use 24-hour HH:MM.' };
  return { year, month, day, hour, minute };
}

// Lahiri ayanamsa in degrees (linear approximation around J2000).
export function ayanamsa(jd) {
  return 23.853 + ((jd - J2000_JD) / 365.25) * (50.29 / 3600);
}

function solveKepler(meanAnomalyDeg, e) {
  const m = norm360(meanAnomalyDeg) * DEG;
  let eAnomaly = m;
  for (let i = 0; i < 8; i += 1) {
    eAnomaly -= (eAnomaly - e * Math.sin(eAnomaly) - m) / (1 - e * Math.cos(eAnomaly));
  }
  return eAnomaly;
}

function sunPosition(d) {
  const w = 282.9404 + 4.70935e-5 * d;
  const e = 0.016709 - 1.151e-9 * d;
  const m = norm360(356.047 + 0.9856002585 * d);
  const ea = solveKepler(m, e);
  const xv = Math.cos(ea) - e;
  const yv = Math.sqrt(1 - e * e) * Math.sin(ea);
  const r = Math.hypot(xv, yv);
  const v = Math.atan2(yv, xv) * RAD;
  const lon = norm360(v + w);
  return {
    lon,
    r,
    x: r * cosDeg(lon),
    y: r * sinDeg(lon),
    meanLon: norm360(m + w),
    meanAnomaly: m,
  };
}

function moonPosition(d, sun) {
  const node = norm360(125.1228 - 0.0529538083 * d);
  const incl = 5.1454;
  const w = norm360(318.0634 + 0.1643573223 * d);
  const a = 60.2666;
  const e = 0.0549;
  const m = norm360(115.3654 + 13.0649929509 * d);
  const ea = solveKepler(m, e);
  const xv = a * (Math.cos(ea) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(ea);
  const v = Math.atan2(yv, xv) * RAD;
  const r = Math.hypot(xv, yv);
  const arg = v + w;
  const xh = r * (cosDeg(node) * cosDeg(arg) - sinDeg(node) * sinDeg(arg) * cosDeg(incl));
  const yh = r * (sinDeg(node) * cosDeg(arg) + cosDeg(node) * sinDeg(arg) * cosDeg(incl));
  const zh = r * (sinDeg(arg) * sinDeg(incl));
  let lon = norm360(Math.atan2(yh, xh) * RAD);
  let lat = Math.atan2(zh, Math.hypot(xh, yh)) * RAD;

  // Main lunar perturbations (degrees).
  const ls = sun.meanLon;
  const lm = norm360(node + w + m);
  const dElong = norm360(lm - ls);
  const f = norm360(lm - node);
  const mm = m;
  const ms = sun.meanAnomaly;

  lon +=
    -1.274 * sinDeg(mm - 2 * dElong) +
    0.658 * sinDeg(2 * dElong) -
    0.186 * sinDeg(ms) -
    0.059 * sinDeg(2 * mm - 2 * dElong) -
    0.057 * sinDeg(mm - 2 * dElong + ms) +
    0.053 * sinDeg(mm + 2 * dElong) +
    0.046 * sinDeg(2 * dElong - ms) +
    0.041 * sinDeg(mm - ms) -
    0.035 * sinDeg(dElong) -
    0.031 * sinDeg(mm + ms) -
    0.015 * sinDeg(2 * f - 2 * dElong) +
    0.011 * sinDeg(mm - 4 * dElong);

  lat +=
    -0.173 * sinDeg(f - 2 * dElong) -
    0.055 * sinDeg(mm - f - 2 * dElong) -
    0.046 * sinDeg(mm + f - 2 * dElong) +
    0.033 * sinDeg(f + 2 * dElong) +
    0.017 * sinDeg(2 * mm + f);

  return { lon: norm360(lon), lat, node };
}

const PLANET_ELEMENTS = {
  mercury: (d) => ({
    node: 48.3313 + 3.24587e-5 * d,
    incl: 7.0047 + 5.0e-8 * d,
    w: 29.1241 + 1.01444e-5 * d,
    a: 0.387098,
    e: 0.205635 + 5.59e-10 * d,
    m: 168.6562 + 4.0923344368 * d,
  }),
  venus: (d) => ({
    node: 76.6799 + 2.4659e-5 * d,
    incl: 3.3946 + 2.75e-8 * d,
    w: 54.891 + 1.38374e-5 * d,
    a: 0.72333,
    e: 0.006773 - 1.302e-9 * d,
    m: 48.0052 + 1.6021302244 * d,
  }),
  mars: (d) => ({
    node: 49.5574 + 2.11081e-5 * d,
    incl: 1.8497 - 1.78e-8 * d,
    w: 286.5016 + 2.92961e-5 * d,
    a: 1.523688,
    e: 0.093405 + 2.516e-9 * d,
    m: 18.6021 + 0.5240207766 * d,
  }),
  jupiter: (d) => ({
    node: 100.4542 + 2.76854e-5 * d,
    incl: 1.303 - 1.557e-7 * d,
    w: 273.8777 + 1.64505e-5 * d,
    a: 5.20256,
    e: 0.048498 + 4.469e-9 * d,
    m: 19.895 + 0.0830853001 * d,
  }),
  saturn: (d) => ({
    node: 113.6634 + 2.3898e-5 * d,
    incl: 2.4886 - 1.081e-7 * d,
    w: 339.3939 + 2.97661e-5 * d,
    a: 9.55475,
    e: 0.055546 - 9.499e-9 * d,
    m: 316.967 + 0.0334442282 * d,
  }),
};

function heliocentric(el) {
  const ea = solveKepler(el.m, el.e);
  const xv = el.a * (Math.cos(ea) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(ea);
  const v = Math.atan2(yv, xv) * RAD;
  const r = Math.hypot(xv, yv);
  const arg = v + el.w;
  const xh = r * (cosDeg(el.node) * cosDeg(arg) - sinDeg(el.node) * sinDeg(arg) * cosDeg(el.incl));
  const yh = r * (sinDeg(el.node) * cosDeg(arg) + cosDeg(el.node) * sinDeg(arg) * cosDeg(el.incl));
  const zh = r * (sinDeg(arg) * sinDeg(el.incl));
  return {
    r,
    lon: norm360(Math.atan2(yh, xh) * RAD),
    lat: Math.atan2(zh, Math.hypot(xh, yh)) * RAD,
  };
}

function giantPerturbations(key, mj, ms) {
  if (key === 'jupiter') {
    return {
      lon:
        -0.332 * sinDeg(2 * mj - 5 * ms - 67.6) -
        0.056 * sinDeg(2 * mj - 2 * ms + 21) +
        0.042 * sinDeg(3 * mj - 5 * ms + 21) -
        0.036 * sinDeg(mj - 2 * ms) +
        0.022 * cosDeg(mj - ms) +
        0.023 * sinDeg(2 * mj - 3 * ms + 52) -
        0.016 * sinDeg(mj - 5 * ms - 69),
      lat: 0,
    };
  }
  return {
    lon:
      0.812 * sinDeg(2 * mj - 5 * ms - 67.6) -
      0.229 * cosDeg(2 * mj - 4 * ms - 2) +
      0.119 * sinDeg(mj - 2 * ms - 3) +
      0.046 * sinDeg(2 * mj - 6 * ms - 69) +
      0.014 * sinDeg(mj - 3 * ms + 32),
    lat: -0.02 * cosDeg(2 * mj - 4 * ms - 2) + 0.018 * sinDeg(2 * mj - 6 * ms - 49),
  };
}

function geocentricPlanet(key, d, sun) {
  const el = PLANET_ELEMENTS[key](d);
  const h = heliocentric(el);
  let lon = h.lon;
  let lat = h.lat;
  if (key === 'jupiter' || key === 'saturn') {
    const mj = norm360(PLANET_ELEMENTS.jupiter(d).m);
    const ms = norm360(PLANET_ELEMENTS.saturn(d).m);
    const corr = giantPerturbations(key, mj, ms);
    lon += corr.lon;
    lat += corr.lat;
  }
  const xh = h.r * cosDeg(lat) * cosDeg(lon);
  const yh = h.r * cosDeg(lat) * sinDeg(lon);
  const zh = h.r * sinDeg(lat);
  const xg = xh + sun.x;
  const yg = yh + sun.y;
  const zg = zh;
  return {
    lon: norm360(Math.atan2(yg, xg) * RAD),
    lat: Math.atan2(zg, Math.hypot(xg, yg)) * RAD,
  };
}

// Tropical ecliptic longitude of the ascendant.
function ascendantTropical(jd, latitude, longitude) {
  const t = (jd - J2000_JD) / 36525;
  const gmst =
    280.46061837 +
    360.98564736629 * (jd - J2000_JD) +
    0.000387933 * t * t -
    (t * t * t) / 38710000;
  const ramc = norm360(gmst + longitude);
  const eps = 23.439291 - 0.0130042 * t;
  const y = cosDeg(ramc);
  const x = -(sinDeg(ramc) * cosDeg(eps) + tanDeg(latitude) * sinDeg(eps));
  return norm360(Math.atan2(y, x) * RAD);
}

function tithiInfo(diff) {
  const index = Math.floor(diff / 12);
  const isShukla = index < 15;
  const within = index % 15;
  let name;
  if (within === 14) {
    name = isShukla ? 'Purnima' : 'Amavasya';
  } else {
    const names = [
      'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
      'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
      'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
    ];
    name = names[within];
  }
  return {
    number: index + 1,
    name,
    paksha: isShukla ? 'Shukla' : 'Krishna',
    label: `${isShukla ? 'Shukla' : 'Krishna'} ${name}`,
  };
}

function karanaName(index) {
  if (index === 0) return 'Kimstughna';
  if (index >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][index - 57];
  return KARANAS[(index - 1) % 7];
}

// Panchang for a Julian Day. Values are computed for that instant, not for
// sunrise, so they are approximate labels.
export function computePanchang(jd) {
  const d = jd - J2000_OFFSET;
  const aya = ayanamsa(jd);
  const sun = sunPosition(d);
  const moon = moonPosition(d, sun);
  const sunSid = norm360(sun.lon - aya);
  const moonSid = norm360(moon.lon - aya);
  const diff = norm360(moonSid - sunSid);
  const nakshatraSize = 360 / 27;
  const nakshatraIndex = Math.floor(moonSid / nakshatraSize);
  const pada = Math.floor((moonSid % nakshatraSize) / (nakshatraSize / 4)) + 1;
  const sum = norm360(moonSid + sunSid);
  const yogaIndex = Math.floor(sum / nakshatraSize);
  const karanaIndex = Math.floor(diff / 6);
  return {
    ayanamsa: aya,
    sunLongitude: sunSid,
    moonLongitude: moonSid,
    sunSignIndex: Math.floor(sunSid / 30),
    moonSignIndex: Math.floor(moonSid / 30),
    tithi: tithiInfo(diff),
    nakshatra: { index: nakshatraIndex, name: NAKSHATRAS[nakshatraIndex], pada },
    yoga: { index: yogaIndex, name: YOGAS[yogaIndex] },
    karana: { index: karanaIndex, name: karanaName(karanaIndex) },
  };
}

// Full birth chart.
// input: { date: 'YYYY-MM-DD', time: 'HH:MM', tz: hours, latitude, longitude }
export function computeKundli(input) {
  const parsed = parseDateTimeInput(input.date, input.time);
  if (parsed.error) return { error: parsed.error };

  const tz = Number(input.tz);
  const latitude = Number(input.latitude);
  const longitude = Number(input.longitude);
  if (!Number.isFinite(tz) || tz < -12 || tz > 14) {
    return { error: 'UTC offset must be a number between -12 and 14.' };
  }
  if (!Number.isFinite(latitude) || latitude < -66 || latitude > 66) {
    return { error: 'Latitude must be a number between -66 and 66.' };
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return { error: 'Longitude must be a number between -180 and 180.' };
  }

  const jd = toJulianDayUTC(parsed.year, parsed.month, parsed.day, parsed.hour, parsed.minute, tz);
  const d = jd - J2000_OFFSET;
  const aya = ayanamsa(jd);
  const dNext = d + 0.5;
  const ayaNext = ayanamsa(jd + 0.5);
  const sun = sunPosition(d);
  const sunNext = sunPosition(dNext);
  const moon = moonPosition(d, sun);
  const moonNext = moonPosition(dNext, sunNext);
  const sunSid = norm360(sun.lon - aya);
  const moonSid = norm360(moon.lon - aya);
  const ascSid = norm360(ascendantTropical(jd, latitude, longitude) - aya);
  const ascSignIndex = Math.floor(ascSid / 30);

  const raw = [
    { key: 'sun', lon: sunSid, next: norm360(sunNext.lon - ayaNext), retro: false },
    { key: 'moon', lon: moonSid, next: norm360(moonNext.lon - ayaNext), retro: false },
  ];

  for (const key of ['mars', 'mercury', 'jupiter', 'venus', 'saturn']) {
    const now = geocentricPlanet(key, d, sun);
    const later = geocentricPlanet(key, dNext, sunNext);
    raw.push({
      key,
      lon: norm360(now.lon - aya),
      next: norm360(later.lon - ayaNext),
      retro: true,
    });
  }

  // Mean lunar node (Rahu); Ketu is always opposite.
  const rahuSid = norm360(moon.node - aya);
  raw.push({ key: 'rahu', lon: rahuSid, next: rahuSid, retro: false });
  raw.push({ key: 'ketu', lon: norm360(rahuSid + 180), next: rahuSid, retro: false });

  const planets = raw.map((item) => {
    const meta = PLANET_META[item.key];
    const signIndex = Math.floor(item.lon / 30);
    const sign = SIGNS[signIndex];
    let retrograde = false;
    if (item.retro) {
      let delta = norm360(item.next - item.lon);
      if (delta > 180) delta -= 360;
      retrograde = delta < 0;
    }
    return {
      key: item.key,
      name: meta.name,
      sanskrit: meta.sanskrit,
      short: meta.short,
      longitude: item.lon,
      signIndex,
      signName: sign.name,
      signSanskrit: sign.sanskrit,
      signSymbol: sign.symbol,
      degree: item.lon % 30,
      house: ((signIndex - ascSignIndex + 12) % 12) + 1,
      retrograde,
    };
  });

  const nakSize = 360 / 27;
  const nakIndex = Math.floor(moonSid / nakSize);
  const moonNakshatra = {
    index: nakIndex,
    name: NAKSHATRAS[nakIndex],
    pada: Math.floor((moonSid % nakSize) / (nakSize / 4)) + 1,
  };

  const houses = [];
  for (let i = 0; i < 12; i += 1) {
    const signIndex = (ascSignIndex + i) % 12;
    houses.push({ number: i + 1, signIndex, sign: SIGNS[signIndex] });
  }

  return {
    ayanamsa: aya,
    ascendant: {
      longitude: ascSid,
      signIndex: ascSignIndex,
      sign: SIGNS[ascSignIndex],
      degree: ascSid % 30,
    },
    planets,
    houses,
    moonNakshatra,
    sunSignIndex: Math.floor(sunSid / 30),
    moonSignIndex: Math.floor(moonSid / 30),
    input: { ...parsed, tz, latitude, longitude },
  };
}

export function formatDegree(deg) {
  const whole = Math.floor(deg);
  const minutes = Math.floor((deg - whole) * 60);
  return `${whole}°${String(minutes).padStart(2, '0')}'`;
}
