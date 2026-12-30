import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, PageHeader, Card, SectionTitle, PrimaryButton, Field, Chip, Note } from '../components/ui';
import { COLORS } from '../theme';
import { useProfile, hasBirthDetails } from '../lib/profileStore';
import { computeKundli } from '../lib/astro';
import { parseDateTimeInput } from '../lib/astro';
import { computeMilan } from '../lib/compatibility';
import { CITIES } from '../data/cities';

const EMPTY_PARTNER = {
  name: '',
  date: '',
  time: '',
  place: 'New Delhi',
  latitude: '28.6139',
  longitude: '77.2090',
  tz: '5.5',
};

export default function KundliMilanScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const [form, setForm] = useState({ ...EMPTY_PARTNER });
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const person1Complete = hasBirthDetails(profile);

  const update = (key, value) => {
    setError('');
    setResult(null);
    setForm((current) => ({ ...current, [key]: value }));
  };

  const pickCity = (city) => {
    setError('');
    setResult(null);
    setForm((current) => ({
      ...current,
      place: city.name,
      latitude: String(city.lat),
      longitude: String(city.lon),
      tz: String(city.tz),
    }));
  };

  const match = () => {
    setError('');
    setResult(null);
    if (!person1Complete) {
      setError('Add your birth details in Profile first.');
      return;
    }
    const lat = Number(form.latitude);
    const lon = Number(form.longitude);
    const tz = Number(form.tz);
    if (!Number.isFinite(lat) || lat < -66 || lat > 66) {
      setError('Partner latitude must be between -66 and 66.');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setError('Partner longitude must be between -180 and 180.');
      return;
    }
    if (!Number.isFinite(tz) || tz < -12 || tz > 14) {
      setError('Partner UTC offset must be between -12 and 14.');
      return;
    }
    const parsed = parseDateTimeInput(form.date, form.time);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }

    const chart1 = computeKundli({
      date: profile.date,
      time: profile.time,
      tz: profile.tz,
      latitude: profile.latitude,
      longitude: profile.longitude,
    });
    if (chart1.error) {
      setError(chart1.error);
      return;
    }
    const chart2 = computeKundli({
      date: form.date,
      time: form.time,
      tz: form.tz,
      latitude: form.latitude,
      longitude: form.longitude,
    });
    if (chart2.error) {
      setError(chart2.error);
      return;
    }

    const milan = computeMilan(chart1, chart2);
    setResult({ milan, chart1, chart2 });
  };

  const moon1 = result ? result.chart1.planets.find((p) => p.key === 'moon') : null;
  const moon2 = result ? result.chart2.planets.find((p) => p.key === 'moon') : null;

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button">
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>
      <PageHeader
        title="Kundli Milan"
        subtitle="Compare two birth charts and see a compatibility score."
      />

      <Card gold>
        <Text style={styles.kicker}>PERSON 1 · YOU</Text>
        {person1Complete ? (
          <Text style={styles.personLine}>
            {profile.name ? profile.name : 'Your chart'} · {profile.date} at {profile.time} · {profile.place}
          </Text>
        ) : (
          <>
            <Text style={styles.emptyText}>Add your birth details first.</Text>
            <PrimaryButton
              label="Open birth profile"
              onPress={() => router.push('/profile')}
              style={styles.emptyButton}
            />
          </>
        )}
      </Card>

      <SectionTitle>Person 2 · Partner</SectionTitle>
      <Card>
        <Field
          label="Name (optional)"
          value={form.name}
          onChangeText={(value) => update('name', value)}
          placeholder="Partner's name"
          autoCapitalize="words"
          autoCorrect={false}
        />
        <Text style={styles.pickLabel}>QUICK PLACE</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.cityScroll}
          contentContainerStyle={styles.cityRow}
          keyboardShouldPersistTaps="handled"
        >
          {CITIES.map((city) => (
            <Chip
              key={city.name}
              label={city.name}
              active={form.place === city.name}
              onPress={() => pickCity(city)}
              style={styles.cityChip}
            />
          ))}
        </ScrollView>
        <Field
          label="Birth date"
          value={form.date}
          onChangeText={(value) => update('date', value)}
          placeholder="YYYY-MM-DD, for example 1995-08-15"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="numbers-and-punctuation"
        />
        <Field
          label="Birth time (24-hour)"
          value={form.time}
          onChangeText={(value) => update('time', value)}
          placeholder="HH:MM, for example 14:30"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="numbers-and-punctuation"
        />
        <Field
          label="Place"
          value={form.place}
          onChangeText={(value) => update('place', value)}
          placeholder="City name"
          autoCapitalize="words"
        />
        <View style={styles.coordRow}>
          <Field
            label="Latitude"
            value={form.latitude}
            onChangeText={(value) => update('latitude', value)}
            placeholder="28.6139"
            keyboardType="numbers-and-punctuation"
            style={styles.coordField}
          />
          <Field
            label="Longitude"
            value={form.longitude}
            onChangeText={(value) => update('longitude', value)}
            placeholder="77.2090"
            keyboardType="numbers-and-punctuation"
            style={styles.coordField}
          />
        </View>
        <Field
          label="UTC offset (hours)"
          value={form.tz}
          onChangeText={(value) => update('tz', value)}
          placeholder="5.5 for India"
          keyboardType="numbers-and-punctuation"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label="Match" onPress={match} style={styles.matchButton} />
      </Card>

      {result ? (
        <>
          <Card gold>
            <Text style={styles.kicker}>RESULT</Text>
            <Text style={styles.scoreLine}>
              {result.milan.total} / {result.milan.max}
            </Text>
            <Text style={styles.verdict}>{result.milan.verdict}</Text>
            <Text style={styles.personLine}>
              {moon1.signSymbol} {moon1.signName} (you) · {moon2.signSymbol} {moon2.signName} (partner)
            </Text>
          </Card>

          <SectionTitle>Factors</SectionTitle>
          {result.milan.factors.map((factor) => (
            <Card key={factor.name} style={styles.factorCard}>
              <View style={styles.factorHead}>
                <Text style={styles.factorName}>{factor.name}</Text>
                <Text style={styles.factorScore}>
                  {factor.score} / {factor.max}
                </Text>
              </View>
              <Text style={styles.factorNote}>{factor.note}</Text>
            </Card>
          ))}

          <Note style={styles.note}>
            Approximate Ashtakoot-style scoring from the birth charts. Use it for reflection, not as
            a final word on a relationship.
          </Note>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingRight: 12,
    marginBottom: 8,
  },
  backText: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: '700',
  },
  kicker: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  personLine: {
    color: COLORS.ink,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  emptyButton: {
    marginTop: 16,
  },
  pickLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
    marginTop: 4,
  },
  cityScroll: {
    marginBottom: 6,
    marginHorizontal: -20,
  },
  cityRow: {
    paddingHorizontal: 20,
  },
  cityChip: {
    marginRight: 8,
  },
  coordRow: {
    flexDirection: 'row',
    gap: 10,
  },
  coordField: {
    flex: 1,
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  matchButton: {
    marginTop: 4,
  },
  scoreLine: {
    color: COLORS.ink,
    fontSize: 34,
    fontWeight: '700',
    marginTop: 8,
  },
  verdict: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  factorCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  factorHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  factorName: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  factorScore: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: '700',
  },
  factorNote: {
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 4,
  },
  note: {
    marginTop: 14,
  },
});