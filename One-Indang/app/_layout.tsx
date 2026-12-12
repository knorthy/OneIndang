import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useColors } from '@/hooks/use-colors';
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Toast from '../components/Toast';
import OrderRealtime from '../components/OrderRealtime';
import { queryClient } from '../services/queryClient';
import { reportError } from '../services/monitoring';

export const unstable_settings = {
  anchor: '(tabs)',
};

// Shown instead of a blank screen if any screen crashes. The error goes to monitoring.
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  const colors = useColors();
  useEffect(() => { reportError(error, 'screen crash'); }, [error]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: colors.canvas }}>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center' }}>Something went wrong</Text>
      <Text style={{ fontSize: 16, color: colors.textSecondary, textAlign: 'center', marginTop: 8 }}>
        We could not show this screen. Your basket and sign-in are safe.
      </Text>
      <Pressable accessibilityRole="button" onPress={retry} style={{ marginTop: 24, minHeight: 48, paddingHorizontal: 28, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.textInverse, fontWeight: '700', fontSize: 16 }}>Try again</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const colors = useColors();
  const base = colors.isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primaryText, background: colors.canvas, card: colors.surface, text: colors.text, border: colors.border },
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(business)" options={{ headerShown: false }} />
          <Stack.Screen name="(services)" options={{ headerShown: false }} />
          <Stack.Screen name="(students)" options={{ headerShown: false }} />
        </Stack>
        <OrderRealtime />
        <Toast />
        <StatusBar style={colors.isDark ? 'light' : 'dark'} />
      </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}