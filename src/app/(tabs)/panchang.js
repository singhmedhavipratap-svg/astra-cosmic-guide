import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, PageHeader, Card, Note, Chip } from '../../components/ui';
import { COLORS } from '../../theme';
import { useProfile } from '../../lib/profileStore';
import { computePanchang, SIGNS, WEEKDAYS, formatDegree } from '../../lib/astro';
import { dateKey, prettyDate, shiftDateKey, weekdayIndex, jdForNow, jdForDateKey } from '../../lib/time';

export default function PanchangScreen() {
  const { profile } = useProfile();
  const tz = Number(profile.tz);
  const safeTz = Number.isFinite(tz) ? tz : 5.5;
  const today = dateKey();
  const [selected, setSelected] = useState(today);
  const isToday = selected === today;

  const panchang = useMemo(() => {
    if (selected === today) return computePanchang(jdForNow(safeTz));
    return computePanchang(jdForDateKey(selected, 12, 0, safeTz));
  }, [selected, today, safeTz]);

  const vara = WEEKDAYS[weekdayIndex(selected)];
  const moonSign = SIGNS[panchang.moonSignIndex];
  const sunSign = SIGNS[panchang.sunSignIndex];
  const tzLabel = `${safeTz >= 0 ? '+' : ''}${safeTz}`;

  return (
    <Screen>
      <PageHeader
        title="Panchang"
        subtitle="Tithi, nakshatra, yoga and karana for the day, calculated for your place."
      />

      <Card>
        <View style={styles.dateRow}>
          <Pressable
            onPress={() => setSelected((current) => shiftDateKey(current, -1))}
            style={styles.arrow}
            accessibilityRole="button"
            accessibilityLabel="Previous day"
          >
            <Text style={styles.arrowText}>‹</Text>
          </Pressable>
          <View style={styles.dateCenter}>
            <Text style={styles.dateText}>{prettyDate(selected)}</Text>
            <Text style={styles.placeText}>
              {profile.place || 'New Delhi'} · UTC {tzLabel}
              {isToday ? ' · now' : ' · noon'}
            </Text>
          </View>
          <Pressable
            onPress={() => setSelected((current) => shiftDateKey(current, 1))}
            style={styles.arrow}
            accessibilityRole="button"
            accessibilityLabel="Next day"
          >
            <Text style={styles.arrowText}>›</Text>
          </Pressable>
        </View>
        {!isToday ? (
          <View style={styles.todayRow}>
            <Chip label="Back to today" active onPress={() => setSelected(today)} />
          </View>
        ) : null}
      </Card>

      <Card gold>
        <Text style={styles.kicker}>TITHI</Text>
        <Text style={styles.tithiName}>
          {panchang.tithi.paksha} {panchang.tithi.name}
        </Text>
        <Text style={styles.tithiSub}>
          Tithi {panchang.tithi.number} of 30 · {panchang.tithi.paksha} paksha
        </Text>
      </Card>

      <View style={styles.grid}>
        <Card style={styles.gridCard}>
          <Text style={styles.kicker}>NAKSHATRA</Text>
          <Text style={styles.value}>{panchang.nakshatra.name}</Text>
          <Text style={styles.hint}>Pada {panchang.nakshatra.pada} · {"Moon's lunar station"}</Text>
        </Card>
        <Card style={styles.gridCard}>
          <Text style={styles.kicker}>YOGA</Text>
          <Text style={styles.value}>{panchang.yoga.name}</Text>
          <Text style={styles.hint}>From the Sun and Moon together</Text>
        </Card>
        <Card style={styles.gridCard}>
          <Text style={styles.kicker}>KARANA</Text>
          <Text style={styles.value}>{panchang.karana.name}</Text>
          <Text style={styles.hint}>Half of a tithi</Text>
        </Card>
        <Card style={styles.gridCard}>
          <Text style={styles.kicker}>VARA</Text>
          <Text style={styles.value}>{vara.name}</Text>
          <Text style={styles.hint}>{vara.sanskrit} · weekday</Text>
        </Card>
      </View>

      <Card>
        <View style={styles.skyRow}>
          <View style={styles.skyItem}>
            <Text style={styles.kicker}>MOON SIGN</Text>
            <Text style={styles.value}>{moonSign.symbol} {moonSign.name}</Text>
            <Text style={styles.hint}>{formatDegree(panchang.moonLongitude % 30)} · {moonSign.sanskrit}</Text>
          </View>
          <View style={styles.skyItem}>
            <Text style={styles.kicker}>SUN SIGN</Text>
            <Text style={styles.value}>{sunSign.symbol} {sunSign.name}</Text>
            <Text style={styles.hint}>{formatDegree(panchang.sunLongitude % 30)} · {sunSign.sanskrit}</Text>
          </View>
        </View>
        <Text style={styles.ayanamsa}>
          Lahiri ayanamsa: {formatDegree(panchang.ayanamsa)} (approximate, linear)
        </Text>
      </Card>

      <Note>
        Approximate panchang. The values are computed for the selected instant, not from sunrise,
        and do not apply local calendar rules. They are not validated for Muhurat or Rahu Kaal.
      </Note>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    color: COLORS.gold,
    fontSize: 26,
    lineHeight: 28,
    fontWeight: '600',
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  dateText: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  placeText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  todayRow: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: -10,
  },
  kicker: {
    color: COLORS.gold,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  tithiName: {
    color: COLORS.ink,
    fontSize: 25,
    fontWeight: '700',
    marginTop: 8,
  },
  tithiSub: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: '48.5%',
  },
  value: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 6,
  },
  hint: {
    color: COLORS.muted,
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 4,
  },
  skyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  skyItem: {
    flex: 1,
  },
  ayanamsa: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
