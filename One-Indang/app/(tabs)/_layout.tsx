import { Stack } from 'expo-router';
import React from 'react';

// Without this the stack would open on the first screen alphabetically (citizen), not Home.
export const unstable_settings = { initialRouteName: 'main' };

// The home screen links to every other screen, so these are plain stack pushes: back gestures
// and the hardware back button pop one screen at a time.
export default function MainLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
