import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, PageHeader, Card, SectionTitle, PrimaryButton, Note } from '../../components/ui';
import KundliChart from '../../components/KundliChart';
import { COLORS } from '../../theme';
import { useProfile, hasBirthDetails } from '../../lib/profileStore';
import { computeKundli, formatDegree, SIGNS } from '../../lib/astro';

export default function KundliScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { width } = useWindowDimensions();
  const [selectedSign, setSelectedSign] = useState(null);
  const complete = hasBirthDetails(profile);

  const chart = useMemo(() => {
    if (!complete) return null;
    return computeKundli({
      date: profile.date,
      time: profile.time,
      tz: profile.tz,
      latitude: profile.latitude,
      longitude: profile.longitude,
    });
  }, [complete, profile.date, profile.time, profile.tz, profile.latitude, profile.longitude]);

  const chartSize = Math.min(width - 78, 322);

  if (!complete) {
    return (
      <Screen>
        <PageHeader
          title="Vedic Kundli"
          subtitle="Lahiri sidereal positions, mean Rahu and Ketu, whole-sign houses."
        />
        <Card gold>
          <Text style={styles.emptyTitle}>Add your birth details</Text>
          <Text style={styles.emptyText}>
            A Kundli needs the birth date, the birth time and the birth place. Add them in your
            profile, then come back to this screen.
          </Text>
          <PrimaryButton
            label="Open birth profile"
            onPress={() => router.push('/profile')}
            style={styles.emptyButton}
          />
        </Card>
        <Note>
          This chart is a reflective guide. It uses an approximate ephemeris and is not a
          substitute for a professional reading.
        </Note>
      </Screen>
    );
  }

  if (chart.error) {
    return (
      <Screen>
        <PageHeader title="Vedic Kundli" />
        <Card gold>
          <Text style={styles.emptyTitle}>Check your birth details</Text>
          <Text style={styles.emptyText}>{chart.error}</Text>
          <PrimaryButton
            label="Edit birth profile"
            onPress={() => router.push('/profile')}
            style={styles.emptyButton}
          />
        </Card>
      </Screen>
    );
  }

  const ascIndex = chart.ascendant.signIndex;
  const activeSign = selectedSign === null ? ascIndex : selectedSign;
  const activeHouse = chart.houses.find((house) => house.signIndex === activeSign);
  const activeSignInfo = SIGNS[activeSign];
  const activePlanets = chart.planets.filter((planet) => planet.signIndex === activeSign);
  const moon = chart.planets.find((planet) => planet.key === 'moon');
  const sun = chart.planets.find((planet) => planet.key === 'sun');

  return (
    <Screen>
      <PageHeader
        title="Vedic Kundli"
        subtitle="Lahiri sidereal positions, mean Rahu and Ketu, whole-sign houses."
      />

      <Card gold>
        <Text style={styles.kicker}>{profile.name ? profile.name.toUpperCase() : 'YOUR CHART'}</Text>
        <Text style={styles.birthLine}>
          {profile.date} at {profile.time} · {profile.place}
        </Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>ASCENDANT</Text>
            <Text style={styles.summaryValue}>
              {chart.ascendant.sign.symbol} {chart.ascendant.sign.name}
            </Text>
            <Text style={styles.summaryHint}>{formatDegree(chart.ascendant.degree)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>MOON SIGN</Text>
            <Text style={styles.summaryValue}>{moon.signSymbol} {moon.signName}</Text>
            <Text style={styles.summaryHint}>{formatDegree(moon.degree)} · house {moon.house}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>NAKSHATRA</Text>
            <Text style={styles.summaryValue}>{chart.moonNakshatra.name}</Text>
            <Text style={styles.summaryHint}>pada {chart.moonNakshatra.pada}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>SUN SIGN</Text>
            <Text style={styles.summaryValue}>{sun.signSymbol} {sun.signName}</Text>
            <Text style={styles.summaryHint}>{formatDegree(sun.degree)} · house {sun.house}</Text>
          </View>
        </View>
      </Card>

      <SectionTitle>Rashi Chart</SectionTitle>
      <Card style={styles.chartCard}>
        <KundliChart
          chart={chart}
          selectedSign={activeSign}
          onSelectSign={setSelectedSign}
          size={chartSize}
        />

        <View style={styles.detail}>
          <View style={styles.detailHead}>
            <Text style={styles.detailTitle}>
              {activeSignInfo.symbol} {activeSignInfo.name}
            </Text>
            <Text style={styles.detailSanskrit}>{activeSignInfo.sanskrit}</Text>
          </View>
          <Text style={styles.detailLine}>
            House {activeHouse ? activeHouse.number : '-'} · Lord {activeSignInfo.ruler} · {activeSignInfo.element}
            {activeSign === ascIndex ? ' · Ascendant (Lagna)' : ''}
          </Text>
          {activePlanets.length > 0 ? (
            activePlanets.map((planet) => (
              <Text key={planet.key} style={styles.detailPlanet}>
                {planet.name} ({planet.sanskrit}) · {formatDegree(planet.degree)}
                {planet.retrograde ? ' · retrograde' : ''} · house {planet.house}
              </Text>
            ))
          ) : (
            <Text style={styles.detailEmpty}>No planets in this sign.</Text>
          )}
        </View>
      </Card>

      <SectionTitle>Planets</SectionTitle>
      <Card style={styles.tableCard}>
        <View style={[styles.tableRow, styles.tableHead]}>
          <Text style={[styles.cellPlanet, styles.headText]}>PLANET</Text>
          <Text style={[styles.cellSign, styles.headText]}>SIGN</Text>
          <Text style={[styles.cellDegree, styles.headText]}>DEGREE</Text>
          <Text style={[styles.cellHouse, styles.headText]}>HOUSE</Text>
        </View>
        {chart.planets.map((planet) => (
          <View key={planet.key} style={styles.tableRow}>
            <Text style={styles.cellPlanet}>
              {planet.name}
              {planet.retrograde ? ' ℞' : ''}
            </Text>
            <Text style={styles.cellSign}>{planet.signName}</Text>
            <Text style={styles.cellDegree}>{formatDegree(planet.degree)}</Text>
            <Text style={styles.cellHouse}>{planet.house}</Text>
          </View>
        ))}
      </Card>

      <Note style={styles.note}>
        Approximate engine: low-precision planetary positions, linear Lahiri ayanamsa, mean Rahu,
        and whole-sign houses. Ketu is opposite Rahu. Use it for reflection, not for precise
        predictions or Muhurat timing. ℞ marks retrograde motion.
      </Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  kicker: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  birthLine: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
    rowGap: 14,
  },
  summaryItem: {
    width: '50%',
    paddingRight: 10,
  },
  summaryLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  summaryValue: {
    color: COLORS.ink,
    fontSize: 15.5,
    fontWeight: '700',
    marginTop: 4,
  },
  summaryHint: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 2,
  },
  chartCard: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  detail: {
    alignSelf: 'stretch',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  detailTitle: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: '700',
  },
  detailSanskrit: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: '600',
  },
  detailLine: {
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 4,
  },
  detailPlanet: {
    color: COLORS.ink,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 6,
  },
  detailEmpty: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 8,
    fontStyle: 'italic',
  },
  tableCard: {
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  tableHead: {
    paddingTop: 8,
  },
  headText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  cellPlanet: {
    flex: 1.35,
    color: COLORS.ink,
    fontSize: 13.5,
    fontWeight: '600',
  },
  cellSign: {
    flex: 1.35,
    color: COLORS.ink,
    fontSize: 13.5,
  },
  cellDegree: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 13,
  },
  cellHouse: {
    flex: 0.65,
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'right',
  },
  note: {
    marginTop: 12,
  },
});
