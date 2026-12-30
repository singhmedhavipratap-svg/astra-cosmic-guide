import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, PageHeader, Card, SectionTitle, PrimaryButton, Note } from '../../components/ui';
import { COLORS } from '../../theme';
import { useProfile, hasBirthDetails } from '../../lib/profileStore';
import { computePanchang, SIGNS } from '../../lib/astro';
import { dateKey, jdForNow, prettyDate } from '../../lib/time';
import { dailyReflection } from '../../data/zodiac';

const MODULES = [
  {
    glyph: '☉',
    title: 'Vedic Kundli',
    text: 'Interactive birth chart, planets, houses and nakshatra.',
    href: '/kundli',
  },
  {
    glyph: '☽',
    title: 'Panchang',
    text: 'Tithi, nakshatra, yoga and karana for the day.',
    href: '/panchang',
  },
  {
    glyph: '❖',
    title: 'Tarot Reflection',
    text: 'Draw three cards for past, present and future.',
    href: '/tarot',
  },
  {
    glyph: '✧',
    title: 'AI Astrology Assistant',
    text: 'Ask about your chart, nakshatra and the sky today.',
    href: '/assistant',
  },
  {
    glyph: '✶',
    title: 'Daily Zodiac',
    text: 'A short reflection for each of the twelve signs.',
    href: '/horoscope',
  },
  {
    glyph: '★',
    title: 'Daily Reading',
    text: 'A personal reading from your birth chart and today\'s sky.',
    href: '/daily-reading',
  },
  {
    glyph: '♥',
    title: 'Kundli Milan',
    text: 'Compare two birth charts and see a compatibility score.',
    href: '/kundli-milan',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const today = dateKey();
  const tz = Number(profile.tz);
  const safeTz = Number.isFinite(tz) ? tz : 5.5;

  const sky = useMemo(() => computePanchang(jdForNow(safeTz)), [today, safeTz]); // eslint-disable-line react-hooks/exhaustive-deps
  const sunSign = SIGNS[sky.sunSignIndex];
  const moonSign = SIGNS[sky.moonSignIndex];
  const reflection = dailyReflection(sky.moonSignIndex, today);
  const complete = hasBirthDetails(profile);

  return (
    <Screen>
      <PageHeader
        title="Cosmic Guide"
        subtitle="Your daily sky, in one quiet place."
        right={
          <PrimaryButton
            label={profile.name ? `◍ ${profile.name.split(' ')[0]}` : '◍ Profile'}
            tone="ghost"
            onPress={() => router.push('/profile')}
            style={styles.profileButton}
          />
        }
      />

      <Card gold>
        <View style={styles.cardHead}>
          <Text style={styles.kicker}>{"TODAY'S SKY"}</Text>
          <Text style={styles.dateText}>{prettyDate(today)}</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Sun</Text>
            <Text style={styles.statValue}>{sunSign.symbol} {sunSign.name}</Text>
            <Text style={styles.statHint}>sidereal</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Moon</Text>
            <Text style={styles.statValue}>{moonSign.symbol} {moonSign.name}</Text>
            <Text style={styles.statHint}>{sky.nakshatra.name}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Tithi</Text>
            <Text style={styles.statValue}>{sky.tithi.name}</Text>
            <Text style={styles.statHint}>{sky.tithi.paksha} paksha</Text>
          </View>
        </View>
        <Text style={styles.todayLine}>
          Moon nakshatra: {sky.nakshatra.name} · pada {sky.nakshatra.pada} · Yoga: {sky.yoga.name}
        </Text>
        <View style={styles.todayActions}>
          <PrimaryButton
            label="Daily zodiac"
            tone="ghost"
            onPress={() => router.push('/horoscope')}
            style={styles.todayButton}
          />
          <PrimaryButton
            label="Panchang"
            tone="ghost"
            onPress={() => router.push('/panchang')}
            style={styles.todayButton}
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.kicker}>{
          `TODAY'S REFLECTION · MOON IN ${reflection.sign.name.toUpperCase()}`
        }</Text>
        <Text style={styles.reflectionLine}>{reflection.line}</Text>
        <Text style={styles.reflectionTheme}>Focus: {reflection.theme}</Text>
      </Card>

      <SectionTitle>Explore</SectionTitle>
      {MODULES.map((module) => (
        <Card
          key={module.href}
          onPress={() => router.push(module.href)}
          accessibilityLabel={module.title}
          style={styles.moduleCard}
        >
          <View style={styles.moduleGlyphBox}>
            <Text style={styles.moduleGlyph}>{module.glyph}</Text>
          </View>
          <View style={styles.moduleText}>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <Text style={styles.moduleSub}>{module.text}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Card>
      ))}

      <SectionTitle>Birth Profile</SectionTitle>
      <Card>
        {complete ? (
          <>
            <Text style={styles.profileLine}>
              {profile.name ? profile.name : 'Your chart'}
            </Text>
            <Text style={styles.profileSub}>
              {profile.date} at {profile.time} · {profile.place}
            </Text>
            <PrimaryButton
              label="Open Kundli"
              onPress={() => router.push('/kundli')}
              style={styles.profileAction}
            />
          </>
        ) : (
          <>
            <Text style={styles.profileLine}>Add your birth details</Text>
            <Text style={styles.profileSub}>
              Your date, time and place of birth are used to draw your Kundli and to set the
              Panchang place. They stay on this device.
            </Text>
            <PrimaryButton
              label="Add birth details"
              onPress={() => router.push('/profile')}
              style={styles.profileAction}
            />
          </>
        )}
      </Card>

      <Note style={styles.disclaimer}>
        Horoscope, tarot and the assistant are for reflection and entertainment, not predictions.
        Panchang and chart values are approximate.
      </Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  kicker: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  dateText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  statValue: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  statHint: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 2,
  },
  todayLine: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
  },
  todayActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  todayButton: {
    flex: 1,
    paddingVertical: 11,
  },
  reflectionLine: {
    color: COLORS.ink,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  reflectionTheme: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 8,
  },
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
  },
  moduleGlyphBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  moduleGlyph: {
    color: COLORS.gold,
    fontSize: 19,
  },
  moduleText: {
    flex: 1,
  },
  moduleTitle: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  moduleSub: {
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 2,
  },
  chevron: {
    color: COLORS.muted,
    fontSize: 24,
    marginLeft: 8,
  },
  profileLine: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  profileSub: {
    color: COLORS.muted,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 5,
  },
  profileAction: {
    marginTop: 14,
  },
  disclaimer: {
    textAlign: 'center',
    marginTop: 18,
  },
});