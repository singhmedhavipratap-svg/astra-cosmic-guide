# ASTRA – Cosmic Guide (React Native)

A React Native (Expo) app built from the ASTRA – Cosmic Guide project. It brings the modules
from the project README into one phone app on a night-blue and gold theme.

## Modules

- **Home** – today's sky: sidereal Sun sign, Moon sign, Moon nakshatra, tithi and a daily
  reflection. Links to every module and to the birth profile.
- **Vedic Kundli** – interactive South Indian Rashi chart. Planets use low-precision Keplerian
  positions with main perturbation terms, Lahiri sidereal positions (linear ayanamsa), mean Rahu,
  Ketu opposite Rahu, and whole-sign houses. Tap any sign to see its house, lord and planets.
- **Panchang** – approximate tithi, nakshatra, yoga, karana and vara for the selected day and
  place. Step to the previous or next day.
- **Tarot** – three-card reflection (Past, Present, Future) with flip animation. Uses the 22 Major
  Arcana from the earlier ASTRA Tarot app.
- **Ask ASTRA** – AI astrology assistant. It calls the ASTRA backend (`POST /api/ai/chat`) when
  `EXPO_PUBLIC_API_URL` is set. Without a backend it answers from an on-device guide that reads
  your chart and today's panchang.
- **Daily Zodiac** – a short reflection for each of the 12 sidereal signs, with today's Moon sign
  highlighted.
- **Birth Profile** – name, birth date, birth time, place, latitude, longitude and UTC offset,
  saved on the device with AsyncStorage.

The AI key never lives in the app. It stays on the server, as in the original project.

## Run

1. Install Node.js 22.13 or newer.
2. Install dependencies and start the app:

   ```bash
   npm install
   npx expo start
   ```

3. Install **Expo Go** on your phone, then scan the QR code. The phone and computer must use the
   same Wi-Fi network.

To use the live AI assistant, copy `.env.example` to `.env`, set `EXPO_PUBLIC_API_URL` to your
ASTRA backend URL, and restart `expo start`. The app expects the backend to expose
`POST /api/ai/chat` with `{ messages: [{ role, content }], context }` and to return
`{ reply }` (or an OpenAI-style `choices[0].message.content`).

## Build an APK without Android Studio

The workflow `.github/workflows/android-debug-apk.yml` builds a debug APK in GitHub Actions and
uploads it as an artifact. It runs on every push to `main`. To start it by hand, open the repo on
GitHub, go to **Actions → Android debug APK → Run workflow**.

When the run is green, open it and download **astra-cosmic-guide-debug-apk** under **Artifacts**.
Unzip the download, copy `app-debug.apk` to your phone, and install it. Allow installs from
this source when Android asks.

The debug APK contains the JavaScript bundle (see `plugins/withDebugJsBundle.js`), so it runs
without the Metro dev server. If Metro is running on the same device, the app loads from Metro
instead. Debug keys sign this APK. It is for testing, not for the Play Store.

## Structure

- `src/app/` – routes (Expo Router). `_layout.js` is the root stack. `(tabs)/` holds the five
  tabs: Home, Kundli, Panchang, Tarot and Ask. `profile.js` and `horoscope.js` are stack screens.
- `src/components/` – shared UI (`ui.js`) and the Kundli chart (`KundliChart.js`).
- `src/lib/astro.js` – the astrology engine: positions, ascendant, houses, nakshatra and panchang.
- `src/lib/profileStore.js` – device profile store (AsyncStorage).
- `src/lib/api.js` – assistant client with an on-device fallback.
- `src/data/` – tarot cards, zodiac reflections and quick-pick cities.
- `assets/` – app icons.
- `plugins/withDebugJsBundle.js` – config plugin that puts the JS bundle inside debug APKs.
- `.github/workflows/android-debug-apk.yml` – builds the debug APK and uploads it as an artifact.

## Not included

The original project's full-stack source was not part of the attached README. This app does not
include the Python backend, user registration/login with JWT, or password hashing. The profile is
stored only on the device. To add accounts, point the app at the ASTRA backend and add the auth
screens.

## Limitations

- The astrology engine is approximate: low-precision positions, linear Lahiri ayanamsa, mean Rahu,
  whole-sign houses. It is not a Swiss Ephemeris implementation.
- Panchang values are labels for the selected instant, not sunrise-based boundaries, and do not
  implement local calendar rules or validated Muhurat/Rahu Kaal.
- Horoscope, tarot and the assistant are for reflection and entertainment, not predictions.
- Page and city UTC offsets are fixed and ignore daylight saving time.
