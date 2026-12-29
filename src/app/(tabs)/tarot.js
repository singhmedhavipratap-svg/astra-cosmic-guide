import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, PageHeader } from '../../components/ui';
import { COLORS } from '../../theme';
import { drawThree } from '../../data/tarotData';

const POSITIONS = ['Past', 'Present', 'Future'];

function TarotCard({ entry, index, onReveal }) {
  const [anim] = useState(() => new Animated.Value(0));
  const revealed = Boolean(entry && entry.revealed);

  useEffect(() => {
    if (revealed) {
      Animated.timing(anim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }).start();
    } else {
      anim.setValue(0);
    }
  }, [entry, revealed, anim]);

  const backOpacity = anim.interpolate({
    inputRange: [0, 0.45, 0.5],
    outputRange: [1, 1, 0],
    extrapolate: 'clamp',
  });
  const frontOpacity = anim.interpolate({
    inputRange: [0, 0.5, 0.55, 1],
    outputRange: [0, 0, 1, 1],
    extrapolate: 'clamp',
  });
  const frontScale = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.92, 0.92, 1],
    extrapolate: 'clamp',
  });
  const lift = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
    extrapolate: 'clamp',
  });

  return (
    <Pressable
      style={styles.slot}
      onPress={() => entry && !revealed && onReveal(index)}
      accessibilityRole="button"
      accessibilityLabel={
        entry ? (revealed ? entry.card.name : `Turn over the ${POSITIONS[index]} card`) : POSITIONS[index]
      }
    >
      <Animated.View style={[styles.cardShell, { transform: [{ translateY: lift }] }]}>
        {!entry ? (
          <View style={[styles.card, styles.emptyCard]}>
            <Text style={styles.emptyMark}>·</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Animated.View style={[styles.face, styles.cardBack, { opacity: backOpacity }]}>
              <View style={styles.backBorder}>
                <Text style={styles.backStar}>✦</Text>
                <Text style={styles.backBrand}>ASTRA</Text>
              </View>
            </Animated.View>
            <Animated.View
              style={[
                styles.face,
                styles.cardFront,
                { opacity: frontOpacity, transform: [{ scale: frontScale }] },
              ]}
            >
              <Text style={styles.numeral}>{entry.card.numeral}</Text>
              <Text style={styles.cardName}>{entry.card.name}</Text>
            </Animated.View>
          </View>
        )}
      </Animated.View>
      <Text style={styles.position}>{POSITIONS[index]}</Text>
    </Pressable>
  );
}

export default function TarotScreen() {
  const [entries, setEntries] = useState([]);
  const [drawn, setDrawn] = useState(false);

  const draw = () => {
    setEntries(drawThree());
    setDrawn(true);
  };

  const reveal = (index) => {
    setEntries((current) =>
      current.map((entry, i) => (i === index ? { ...entry, revealed: true } : entry))
    );
  };

  const revealedCount = entries.filter((entry) => entry.revealed).length;

  return (
    <Screen>
      <PageHeader
        title="Tarot Reflection"
        subtitle="Three cards, one quiet look inward. Hold a question in mind, then draw."
      />

      <View style={styles.row}>
        {[0, 1, 2].map((index) => (
          <TarotCard key={index} index={index} entry={entries[index] || null} onReveal={reveal} />
        ))}
      </View>

      <Pressable style={styles.button} onPress={draw} accessibilityRole="button">
        <Text style={styles.buttonText}>{drawn ? 'Shuffle and draw again' : 'Draw three cards'}</Text>
      </Pressable>

      {drawn && revealedCount < 3 ? (
        <Text style={styles.hint}>
          Tap each card to turn it over. {3 - revealedCount} left.
        </Text>
      ) : null}

      {entries.map(
        (entry, index) =>
          entry.revealed && (
            <View key={index} style={styles.reading}>
              <Text style={styles.readingLabel}>{POSITIONS[index]}</Text>
              <Text style={styles.readingName}>
                {entry.card.numeral} · {entry.card.name}
              </Text>
              <Text style={styles.keywords}>{entry.card.keywords.join('  ·  ')}</Text>
              <Text style={styles.meaning}>{entry.card.meaning}</Text>
            </View>
          )
      )}

      <Text style={styles.disclaimer}>
        For reflection and entertainment only. Tarot is not a prediction.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  slot: {
    width: 96,
    alignItems: 'center',
  },
  cardShell: {
    width: 96,
    height: 150,
  },
  card: {
    width: 96,
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  emptyMark: {
    color: 'rgba(148, 163, 184, 0.6)',
    fontSize: 26,
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  cardBack: {
    backgroundColor: '#1b1f4b',
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  backBorder: {
    flex: 1,
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 194, 107, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backStar: {
    color: COLORS.gold,
    fontSize: 34,
  },
  backBrand: {
    color: 'rgba(245, 194, 107, 0.75)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 3,
    marginTop: 8,
  },
  cardFront: {
    backgroundColor: '#151a3a',
    borderWidth: 1,
    borderColor: 'rgba(245, 194, 107, 0.7)',
  },
  numeral: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  cardName: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  position: {
    color: COLORS.muted,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 10,
  },
  button: {
    marginTop: 28,
    backgroundColor: COLORS.gold,
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: '#1b1404',
    fontSize: 16,
    fontWeight: '700',
  },
  hint: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },
  reading: {
    marginTop: 18,
    padding: 16,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  readingLabel: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  readingName: {
    color: COLORS.ink,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 6,
  },
  keywords: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
  },
  meaning: {
    color: COLORS.ink,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  disclaimer: {
    color: 'rgba(148, 163, 184, 0.75)',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 30,
  },
});
