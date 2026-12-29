// Quick sanity checks for the astrology engine. Run: node scripts/check-astro.mjs
// Copies the engine functions by importing the source through a data URL so the
// project stays a plain Expo app (no "type": "module" needed).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const source = fs.readFileSync(path.join(root, 'src/lib/astro.js'), 'utf8');
const mod = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const {
  computeKundli,
  computePanchang,
  julianDay,
  toJulianDayUTC,
  SIGNS,
} = mod;

function assert(condition, label, detail = '') {
  if (!condition) {
    console.error(`FAIL ${label} ${detail}`);
    process.exitCode = 1;
  } else {
    console.log(`ok   ${label} ${detail}`);
  }
}

// 1. Julian Day for 2000-01-01 12:00 UTC is 2451545.0.
assert(Math.abs(julianDay(2000, 1, 1.5) - 2451545.0) < 1e-6, 'JD 2000-01-01 12:00 UTC', julianDay(2000, 1, 1.5));

// 2. March equinox 2025-03-20 09:01 UTC: tropical Sun near 0 degrees.
//    Sidereal Sun should then be near 360 - 24.2 = 335.8 (Pisces).
const equinoxJd = toJulianDayUTC(2025, 3, 20, 9, 1, 0);
const eq = computePanchang(equinoxJd);
assert(eq.sunSignIndex === 11, 'Sun in Pisces at 2025 equinox (sidereal)', `${eq.sunLongitude.toFixed(2)} deg ${SIGNS[eq.sunSignIndex].name}`);

// 3. Full moon is 2025-01-13 22:27 UTC; check 12:00 UTC the same day (Purnima).
const fullMoonJd = toJulianDayUTC(2025, 1, 13, 12, 0, 0);
const fm = computePanchang(fullMoonJd);
assert(fm.tithi.number === 15, 'Purnima on 2025-01-13 before the full moon', fm.tithi.label);

// 4. New moon is 2025-01-29 12:36 UTC; check 06:00 UTC the same day (Amavasya).
const newMoonJd = toJulianDayUTC(2025, 1, 29, 6, 0, 0);
const nm = computePanchang(newMoonJd);
assert(nm.tithi.number === 30, 'Amavasya on 2025-01-29 before the new moon', nm.tithi.label);

// 5. India independence chart: 1947-08-15 00:00 IST, New Delhi.
const chart = computeKundli({
  date: '1947-08-15',
  time: '00:00',
  tz: 5.5,
  latitude: 28.6139,
  longitude: 77.209,
});
assert(!chart.error, 'Kundli computes', chart.error || '');
const names = chart.planets.map((p) => `${p.key}:${p.signName}(${p.house})${p.retrograde ? 'R' : ''}`).join(' ');
console.log('     Ascendant:', chart.ascendant.sign.name, chart.ascendant.degree.toFixed(2));
console.log('     Planets:  ', names);
console.log('     Moon nak: ', chart.moonNakshatra.name, 'pada', chart.moonNakshatra.pada);
assert(chart.ascendant.sign.name === 'Taurus', '1947-08-15 Delhi ascendant is Taurus (known chart)', chart.ascendant.sign.name);
assert(chart.planets.find((p) => p.key === 'sun').signName === 'Cancer', '1947-08-15 sidereal Sun in Cancer');
assert(chart.planets.find((p) => p.key === 'moon').signName === 'Cancer', '1947-08-15 sidereal Moon in Cancer');
assert(chart.planets.find((p) => p.key === 'moon').house === 3, '1947-08-15 Moon in 3rd house (whole sign)');
assert(chart.planets.find((p) => p.key === 'rahu').house === ((chart.planets.find((p) => p.key === 'rahu').signIndex - chart.ascendant.signIndex + 12) % 12) + 1, 'Rahu house is whole-sign');

// 6. Saturn retrograde check: Saturn was retrograde in mid-2025 (Jun-Nov).
const retroChart = computeKundli({ date: '2025-07-15', time: '12:00', tz: 5.5, latitude: 28.6139, longitude: 77.209 });
const saturn = retroChart.planets.find((p) => p.key === 'saturn');
assert(saturn.retrograde === true, 'Saturn retrograde in Jul 2025', String(saturn.retrograde));

// 7. Input validation.
assert(Boolean(computeKundli({ date: '2025-02-30', time: '12:00', tz: 5.5, latitude: 28, longitude: 77 }).error), 'Rejects invalid date 2025-02-30');
assert(Boolean(computeKundli({ date: '2025-02-03', time: '25:00', tz: 5.5, latitude: 28, longitude: 77 }).error), 'Rejects invalid time 25:00');
assert(Boolean(computeKundli({ date: '2025-02-03', time: '12:00', tz: 99, latitude: 28, longitude: 77 }).error), 'Rejects invalid UTC offset');

if (process.exitCode) {
  console.error('Astro checks failed.');
} else {
  console.log('All astro checks passed.');
}
