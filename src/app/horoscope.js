import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, PageHeader, Card, Chip, Note } from '../components/ui';
import { COLORS } from '../theme';
import { useProfile } from '../lib/profileStore';
import { computePanchang, SIGNS } from '../lib/astro';
import { dateKey, jdForNow, prettyDate } from '../lib/time';
import { ZODIAC, dailyReflection } from '../data/zodiac';

export default function HoroscopeScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const today = dateKey();
  const tz = Number(profile.tz);
  const safeTz = Number.isFinite(tz) ? tz : 5.5;
  const sky = useMemo(() => computePanchang(jdForNow(safeTz)), [today, safeTz]); // eslint-disable-line react-hooks/exhaustive-deps
  const [selected, setSelected] = useState(sky.moonSignIndex);
  const reflection = dailyReflection(selected, today);
  const sign = reflection.sign;
  const sun = SIGNS[sky.sunSignIndex];
  const moon = SIGNS[sky.moonSignIndex];

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button">
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>
      <PageHeader
        title="Daily Zodiac"
        subtitle="A short reflection for each sign, from the Vedic (sidereal) zodiac."
      />

      <Card gold>
        <Text style={styles.kicker}>THE SKY TODAY · {prettyDate(today).toUpperCase()}</Text>
        <Text style={styles.skyLine}>
          The Moon is in {moon.symbol} {moon.name} ({moon.sanskrit}) today. The Sun is in {sun.symbol}{' '}
          {sun.name}.
        </Text>
        <Text style={styles.skyHint}>
          Moon nakshatra: {sky.nakshatra.name} · Tithi: {sky.tithi.label}
        </Text>
      </Card>

      <Text style={styles.pickLabel}>CHOOSE A SIGN</Text>
      <View style={styles.chips}>
        {ZODIAC.map((item, index) => (
          <Chip
            key={item.id}
            label={`${item.symbol} ${item.name}`}
            active={selected === index}
            onPress={() => setSelected(index)}
          />
        ))}
      </View>

      <Card style={styles.signCard}>
        <View style={styles.signHead}>
          <Text style={styles.signSymbol}>{sign.symbol}</Text>
          <View style={styles.signHeadText}>
            <Text style={styles.signName}>{sign.name}</Text>
            <Text style={styles.signSanskrit}>{sign.sanskrit} · {sign.dates}</Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>ELEMENT</Text>
            <Text style={styles.metaValue}>{sign.element}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>RULER</Text>
            <Text style={styles.metaValue}>{sign.ruler}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>{"TODAY'S FOCUS"}</Text>
            <Text style={styles.metaValue}>{reflection.theme}</Text>
          </View>
        </View>
        <Text style={styles.reflection}>{reflection.line}</Text>
        {selected === sky.moonSignIndex ? (
          <Text style={styles.highlight}>The Moon is in your sign today.</Text>
        ) : null}
      </Card>

      <Note style={styles.note}>
        The Sun sign dates are approximate sidereal dates. A daily reflection is a prompt for
        thought, not a forecast.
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
  skyLine: {
    color: COLORS.ink,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  skyHint: {
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 8,
  },
  pickLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  signCard: {
    marginTop: 10,
    padding: 18,
  },
  signHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signSymbol: {
    color: COLORS.gold,
    fontSize: 38,
    marginRight: 14,
  },
  signHeadText: {
    flex: 1,
  },
  signName: {
    color: COLORS.ink,
    fontSize: 22,
    fontWeight: '700',
  },
  signSanskrit: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  metaBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaLabel: {
    color: COLORS.muted,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  metaValue: {
    color: COLORS.ink,
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 4,
  },
  reflection: {
    color: COLORS.ink,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 18,
  },
  highlight: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
  },
  note: {
    marginTop: 14,
  },
});
