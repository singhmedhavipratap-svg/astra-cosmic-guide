import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { COLORS } from '../../theme';

const TABS = [
  { name: 'index', title: 'Home', glyph: '✦' },
  { name: 'kundli', title: 'Kundli', glyph: '☉' },
  { name: 'panchang', title: 'Panchang', glyph: '☽' },
  { name: 'tarot', title: 'Tarot', glyph: '❖' },
  { name: 'assistant', title: 'Ask', glyph: '✧' },
  { name: 'consult', title: 'Consult', glyph: 'ॐ' },
  { name: 'remedies', title: 'Remedies', glyph: '♦' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.tabBar,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => (
              <Text style={[styles.glyph, { color }]}>{tab.glyph}</Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  glyph: {
    fontSize: 18,
    lineHeight: 20,
  },
});
