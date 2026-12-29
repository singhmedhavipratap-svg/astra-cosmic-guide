import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { SIGNS } from '../lib/astro';

// South Indian chart: signs stay in fixed cells and the ascendant is marked.
const TOP = [11, 0, 1, 2]; // Pisces, Aries, Taurus, Gemini
const LEFT = [10, 9]; // Aquarius, Capricorn
const RIGHT = [3, 4]; // Cancer, Leo
const BOTTOM = [8, 7, 6, 5]; // Sagittarius, Scorpio, Libra, Virgo

export default function KundliChart({ chart, selectedSign, onSelectSign, size }) {
  const cell = Math.floor(size / 4);
  const planetsBySign = {};
  chart.planets.forEach((planet) => {
    if (!planetsBySign[planet.signIndex]) planetsBySign[planet.signIndex] = [];
    planetsBySign[planet.signIndex].push(planet);
  });
  const houseBySign = {};
  chart.houses.forEach((house) => {
    houseBySign[house.signIndex] = house.number;
  });

  const renderCell = (signIndex) => {
    const sign = SIGNS[signIndex];
    const planets = planetsBySign[signIndex] || [];
    const isAsc = signIndex === chart.ascendant.signIndex;
    const selected = signIndex === selectedSign;
    return (
      <Pressable
        key={signIndex}
        onPress={() => onSelectSign(signIndex)}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={`${sign.name}, house ${houseBySign[signIndex]}${isAsc ? ', ascendant' : ''}`}
        style={[
          styles.cell,
          { width: cell, height: cell },
          selected && styles.cellSelected,
          isAsc && styles.cellAsc,
        ]}
      >
        <View style={styles.cellTop}>
          <Text style={[styles.cellSign, selected && styles.cellSignSelected]}>{sign.short}</Text>
          {isAsc ? <Text style={styles.ascTag}>Asc</Text> : <Text style={styles.houseTag}>{houseBySign[signIndex]}</Text>}
        </View>
        <View style={styles.planetWrap}>
          {planets.map((planet) => (
            <Text key={planet.key} style={styles.planetText} numberOfLines={1}>
              {planet.short} {Math.floor(planet.degree)}°{planet.retrograde ? ' R' : ''}
            </Text>
          ))}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.grid, { width: cell * 4 }]}>
      <View style={styles.row}>{TOP.map(renderCell)}</View>
      <View style={styles.row}>
        <View>{LEFT.map(renderCell)}</View>
        <View style={[styles.center, { width: cell * 2, height: cell * 2 }]}>
          <Text style={styles.centerStar}>✦</Text>
          <Text style={styles.centerTitle}>Rashi</Text>
          <Text style={styles.centerSub}>South Indian{'\n'}Tap a sign</Text>
        </View>
        <View>{RIGHT.map(renderCell)}</View>
      </View>
      <View style={styles.row}>{BOTTOM.map(renderCell)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(17, 23, 55, 0.9)',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    borderWidth: 0.5,
    borderColor: 'rgba(148, 163, 184, 0.28)',
    padding: 4,
  },
  cellSelected: {
    backgroundColor: COLORS.goldSoft,
  },
  cellAsc: {
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
  cellTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cellSign: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cellSignSelected: {
    color: COLORS.gold,
  },
  ascTag: {
    color: '#1b1404',
    backgroundColor: COLORS.gold,
    fontSize: 8,
    fontWeight: '800',
    paddingHorizontal: 3,
    borderRadius: 3,
    overflow: 'hidden',
  },
  houseTag: {
    color: COLORS.faint,
    fontSize: 9,
    fontWeight: '600',
  },
  planetWrap: {
    marginTop: 3,
  },
  planetText: {
    color: COLORS.ink,
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 12,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(148, 163, 184, 0.28)',
    backgroundColor: 'rgba(245, 194, 107, 0.04)',
  },
  centerStar: {
    color: COLORS.gold,
    fontSize: 20,
    marginBottom: 4,
  },
  centerTitle: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  centerSub: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 14,
  },
});
