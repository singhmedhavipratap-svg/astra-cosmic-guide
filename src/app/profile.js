import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, PageHeader, Card, SectionTitle, PrimaryButton, Field, Chip, Note } from '../components/ui';
import { COLORS } from '../theme';
import { useProfile, DEFAULT_PROFILE } from '../lib/profileStore';
import { parseDateTimeInput } from '../lib/astro';
import { CITIES } from '../data/cities';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, saveProfile } = useProfile();
  const [form, setForm] = useState({ ...DEFAULT_PROFILE, ...profile });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const update = (key, value) => {
    setSaved(false);
    setError('');
    setForm((current) => ({ ...current, [key]: value }));
  };

  const pickCity = (city) => {
    setSaved(false);
    setError('');
    setForm((current) => ({
      ...current,
      place: city.name,
      latitude: String(city.lat),
      longitude: String(city.lon),
      tz: String(city.tz),
    }));
  };

  const save = async () => {
    setError('');
    setSaved(false);
    const lat = Number(form.latitude);
    const lon = Number(form.longitude);
    const tz = Number(form.tz);
    if (!Number.isFinite(lat) || lat < -66 || lat > 66) {
      setError('Latitude must be a number between -66 and 66.');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setError('Longitude must be a number between -180 and 180.');
      return;
    }
    if (!Number.isFinite(tz) || tz < -12 || tz > 14) {
      setError('UTC offset must be a number between -12 and 14, for example 5.5.');
      return;
    }
    const hasDate = form.date.trim().length > 0;
    const hasTime = form.time.trim().length > 0;
    if (hasDate || hasTime) {
      const parsed = parseDateTimeInput(form.date, form.time);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
    }
    await saveProfile({
      ...form,
      name: form.name.trim(),
      place: form.place.trim() || DEFAULT_PROFILE.place,
    });
    setSaved(true);
    setTimeout(() => {
      if (router.canGoBack()) router.back();
    }, 550);
  };

  return (
    <Screen>
      <PageHeader
        title="Birth Profile"
        subtitle="Your details are saved on this device. They are used for your Kundli and the Panchang place."
      />

      <SectionTitle>Quick place</SectionTitle>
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

      <Card>
        <Field
          label="Name (optional)"
          value={form.name}
          onChangeText={(value) => update('name', value)}
          placeholder="Your name"
          autoCapitalize="words"
          autoCorrect={false}
        />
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
        {saved ? <Text style={styles.saved}>Saved. Your profile is up to date.</Text> : null}

        <PrimaryButton
          label={saved ? 'Saved ✓' : 'Save profile'}
          onPress={save}
          disabled={saved}
          style={styles.saveButton}
        />
      </Card>

      <Note>
        The UTC offset for a birth time is the offset that applied at that place and date. Quick
        cities use fixed offsets and do not apply daylight saving time. Account sign-up, login and
        cloud sync come from the ASTRA backend, not from this device.
      </Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  saved: {
    color: COLORS.success,
    fontSize: 13,
    marginBottom: 10,
  },
  saveButton: {
    marginTop: 4,
  },
});
