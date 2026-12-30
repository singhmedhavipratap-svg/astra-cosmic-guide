import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, PageHeader, Card, Note, PrimaryButton } from '../components/ui';
import { COLORS } from '../theme';
import { useProfile, hasBirthDetails } from '../lib/profileStore';
import { computeKundli, computePanchang, SIGNS } from '../lib/astro';
import { dateKey, jdForNow, prettyDate } from '../lib/time';
import { dailyReflection } from '../data/zodiac';

export default function DailyReadingScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const today = dateKey();
  const tz = Number(profile.tz);
  const safeTz = Number.isFinite(tz) ? tz : 5.5;
  const complete = hasBirthDetails(profile);

  const chart = useMemo(() => {
    if (!complete) return null;
    try {
      const result = computeKundli({
        date: profile.date,
        time: profile.time,
        tz: profile.tz,
        latitude: profile.latitude,
        longitude: profile.longitude,
      });
      return result && result.error ? null : result;
    } catch {
      return null;
    }
  }, [complete, profile.date, profile.time, profile.tz, profile.latitude, profile.longitude]);

  const sky = useMemo(() => computePanchang(jdForNow(safeTz)), [today, safeTz]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!complete || !chart) {
    return (
      <Screen>
        <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button">
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
        <PageHeader title="Daily Reading" subtitle="A personal reading from your birth chart." />
        <Card gold>
          <Text style={styles.emptyTitle}>Add your birth details</Text>
          <Text style={styles.emptyText}>
            A personal reading needs your birth date, time and place. Add them in your profile, then
            come back.
          </Text>
          <PrimaryButton
            label="Open birth profile"
            onPress={() => router.push('/profile')}
            style={styles.emptyButton}
          />
        </Card>
      </Screen>
    );
  }

  const moon = chart.planets.find((p) => p.key === 'moon');
  const sun = chart.planets.find((p) => p.key === 'sun');
  const asc = chart.ascendant;
  const reflection = dailyReflection(moon.signIndex, today);
  const todayMoon = SIGNS[sky.moonSignIndex];
  const todaySun = SIGNS[sky.sunSignIndex];

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button">
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>
      <PageHeader
        title="Daily Reading"
        subtitle="A personal reflection from your birth chart and today's sky."
      />

      <Card gold>
        <Text style={styles.kicker}>{prettyDate(today).toUpperCase()}</Text>
        <Text style={styles.titleLine}>
          {profile.name ? `${profile.name}, ` : ''}your Moon is in {moon.signSymbol} {moon.signName}.
        </Text>
        <Text style={styles.subLine}>
          Ascendant {asc.sign.symbol} {asc.sign.name} · Sun {sun.signSymbol} {sun.signName} · Nakshatra{' '}
          {chart.moonNakshatra.name}
        </Text>
      </Card>

      <Card>
        <Text style={styles.sectionKicker}>TODAY'S SKY</Text>
        <Text style={styles.body}>
          The Moon is in {todayMoon.symbol} {todayMoon.name} today and the Sun is in{' '}
          {todaySun.symbol} {todaySun.name}. Tithi: {sky.tithi.label}. Nakshatra:{' '}
          {sky.nakshatra.name}, pada {sky.nakshatra.pada}.
        </Text>
      </Card>

      <Card>
        <Text style={styles.sectionKicker}>YOUR REFLECTION</Text>
        <Text style={styles.body}>{reflection.line}</Text>
        <Text style={styles.theme}>Focus: {reflection.theme}</Text>
      </Card>

      <Card>
        <Text style={styles.sectionKicker}>DAILY TIP</Text>
        <Text style={styles.body}>
          {moon.signName === todayMoon.name
            ? 'The Moon returns to your birth Moon sign today. A good day for quiet reflection and finishing old tasks.'
            : `Your birth Moon is in ${moon.signName}. Today the Moon is in ${todayMoon.name}. Notice the shift in mood and pace.`}
        </Text>
      </Card>

      <Note style={styles.note}>
        This reading is a prompt for reflection, not a prediction. Values are approximate.
      </Note>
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
  titleLine: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 8,
    lineHeight: 24,
  },
  subLine: {
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 6,
  },
  sectionKicker: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
  },
  body: {
    color: COLORS.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  theme: {
    color: COLORS.muted,
    fontSize: 12.5,
    marginTop: 8,
  },
  emptyTitle: {
    color: COLORS.ink,
    fontSize: 18,
    fontWeight: '700',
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
  note: {
    marginTop: 14,
  },
});