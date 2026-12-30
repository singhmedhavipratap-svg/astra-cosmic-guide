import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ProfileProvider } from '../lib/profileStore';
import { COLORS } from '../theme';

export default function RootLayout() {
  return (
    <ProfileProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.night },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
        <Stack.Screen name="horoscope" />
        <Stack.Screen name="daily-reading" />
        <Stack.Screen name="kundli-milan" />
      </Stack>
    </ProfileProvider>
  );
}
