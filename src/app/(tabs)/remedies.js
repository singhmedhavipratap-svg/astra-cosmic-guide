import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../theme';
import { useProfile, hasBirthDetails } from '../../lib/profileStore';
import { computeKundli } from '../../lib/astro';

const GEMSTONES = {
  Sun: { name: 'Ruby', sanskrit: 'Manik', color: '#e04040' },
  Moon: { name: 'Pearl', sanskrit: 'Moti', color: '#f0f0f0' },
  Mars: { name: 'Red Coral', sanskrit: 'Moonga', color: '#ff6b6b' },
  Mercury: { name: 'Emerald', sanskrit: 'Panna', color: '#2ecc71' },
  Jupiter: { name: 'Yellow Sapphire', sanskrit: 'Pukhraj', color: '#f1c40f' },
  Venus: { name: 'Diamond', sanskrit: 'Heera', color: '#bdc3c7' },
  Saturn: { name: 'Blue Sapphire', sanskrit: 'Neelam', color: '#2980b9' },
  Rahu: { name: 'Hessonite', sanskrit: 'Gomed', color: '#d35400' },
  Ketu: { name: 'Cat\'s Eye', sanskrit: 'Lehsunia', color: '#8e44ad' },
};

const MANTRAS = {
  Sun: 'Om Suryaya Namaha',
  Moon: 'Om Chandraya Namaha',
  Mars: 'Om Mangalaya Namaha',
  Mercury: 'Om Budhaya Namaha',
  Jupiter: 'Om Guruve Namaha',
  Venus: 'Om Shukraya Namaha',
  Saturn: 'Om Shanaye Namaha',
  Rahu: 'Om Rahave Namaha',
  Ketu: 'Om Ketave Namaha',
};

const REMEDIES = {
  Sun: ['Offer water to the Sun at sunrise.', 'Wear ruby on Sunday.', 'Chant Gayatri mantra daily.'],
  Moon: ['Drink water in a silver glass.', 'Wear pearl on Monday.', 'Fast on Mondays.'],
  Mars: ['Donate red lentils on Tuesday.', 'Wear red coral on Tuesday.', 'Chant Hanuman Chalisa.'],
  Mercury: ['Donate green vegetables on Wednesday.', 'Wear emerald on Wednesday.', 'Feed green fodder to cows.'],
  Jupiter: ['Donate yellow items on Thursday.', 'Wear yellow sapphire on Thursday.', 'Chant Vishnu Sahasranama.'],
  Venus: ['Donate white items on Friday.', 'Wear diamond on Friday.', 'Worship Goddess Lakshmi.'],
  Saturn: ['Donate black sesame on Saturday.', 'Wear blue sapphire on Saturday.', 'Light a sesame oil lamp.'],
  Rahu: ['Donate black gram on Saturday.', 'Wear hessonite.', 'Chant Durga mantra.'],
  Ketu: ['Donate brown items on Tuesday.', 'Wear cat\'s eye.', 'Chant Ganesha mantra.'],
};

export default function RemediesScreen() {
  const { profile } = useProfile();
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

  const ascendantRuler = chart ? chart.ascendant.sign.ruler : null;
  const weakPlanets = chart
    ? chart.planets.filter((p) => p.retrograde || p.house >= 8)
    : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.brand}>ASTRA</Text>
          <Text style={styles.title}>Remedies (Upay)</Text>
          <Text style={styles.subtitle}>
            {chart
              ? 'Gemstones, mantras and remedies based on your birth chart.'
              : 'Add your birth details in Profile to see your remedies.'}
          </Text>
        </View>

        {chart ? (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Your ascendant ruler</Text>
              <Text style={styles.cardBody}>
                {chart.ascendant.sign.name} ({chart.ascendant.sign.sanskrit}) is ruled by {ascendantRuler}.
              </Text>
              {GEMSTONES[ascendantRuler] ? (
                <View style={styles.gemRow}>
                  <View style={[styles.gemDot, { backgroundColor: GEMSTONES[ascendantRuler].color }]} />
                  <Text style={styles.gemText}>
                    {GEMSTONES[ascendantRuler].name} ({GEMSTONES[ascendantRuler].sanskrit})
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Gemstone recommendations</Text>
              {chart.planets.map((planet) => {
                const gem = GEMSTONES[planet.name];
                if (!gem) return null;
                return (
                  <View key={planet.key} style={styles.row}>
                    <View style={[styles.gemDot, { backgroundColor: gem.color }]} />
                    <Text style={styles.rowText}>
                      {planet.name} ({planet.signName}) — {gem.name}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Mantras</Text>
              {ascendantRuler && MANTRAS[ascendantRuler] ? (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>{ascendantRuler} (Lagna lord)</Text>
                  <Text style={styles.rowText}>{MANTRAS[ascendantRuler]}</Text>
                </View>
              ) : null}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Moon</Text>
                <Text style={styles.rowText}>{MANTRAS.Moon}</Text>
              </View>
            </View>

            {weakPlanets.length > 0 ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Remedies for weak planets</Text>
                {weakPlanets.map((planet) => (
                  <View key={planet.key} style={styles.remedyBlock}>
                    <Text style={styles.remedyTitle}>{planet.name}</Text>
                    {(REMEDIES[planet.name] || []).map((r, i) => (
                      <Text key={i} style={styles.remedyItem}>• {r}</Text>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>General remedies</Text>
              <Text style={styles.remedyItem}>• Light a ghee lamp every evening.</Text>
              <Text style={styles.remedyItem}>• Donate food on Saturdays.</Text>
              <Text style={styles.remedyItem}>• Chant your ishta devata mantra daily.</Text>
              <Text style={styles.remedyItem}>• Keep a fast on the day of your ascendant ruler.</Text>
            </View>
          </>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardBody}>
              Open the Profile screen and add your birth date, time and place. Then come back here to see your remedies.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.night },
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 48 },
  header: { marginBottom: 16 },
  brand: { color: COLORS.gold, fontSize: 12, fontWeight: '700', letterSpacing: 5, marginBottom: 8 },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: '700' },
  subtitle: { color: COLORS.muted, fontSize: 12.5, lineHeight: 18, marginTop: 6 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: { color: COLORS.gold, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  cardBody: { color: COLORS.ink, fontSize: 14, lineHeight: 20 },
  gemRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  gemDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: COLORS.border },
  gemText: { color: COLORS.ink, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  rowLabel: { color: COLORS.gold, fontSize: 13, fontWeight: '700', width: 70 },
  rowText: { color: COLORS.ink, fontSize: 13, flex: 1 },
  remedyBlock: { marginBottom: 10 },
  remedyTitle: { color: COLORS.gold, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  remedyItem: { color: COLORS.ink, fontSize: 13, lineHeight: 20, marginLeft: 4 },
});
