import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'astra.profile.v1';

export const DEFAULT_PROFILE = {
  name: '',
  date: '',
  time: '',
  place: 'New Delhi',
  latitude: '28.6139',
  longitude: '77.2090',
  tz: '5.5',
};

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            const saved = JSON.parse(raw);
            if (saved && typeof saved === 'object') {
              setProfile({ ...DEFAULT_PROFILE, ...saved });
            }
          } catch {
            // Ignore a corrupted saved profile and keep the defaults.
          }
        }
        setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveProfile = useCallback(async (next) => {
    const clean = { ...DEFAULT_PROFILE, ...next };
    setProfile(clean);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Keep the profile in memory even if the device store fails.
    }
    return clean;
  }, []);

  const value = useMemo(() => ({ profile, ready, saveProfile }), [profile, ready, saveProfile]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}

export function hasBirthDetails(profile) {
  return Boolean(profile && profile.date && profile.time);
}
