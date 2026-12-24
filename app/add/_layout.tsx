import { Stack } from 'expo-router';

import { COLORS } from '@/theme';

/** Flusso di aggiunta carta in 2 passi. */
export default function AddLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="new-brand" />
      <Stack.Screen name="scan" options={{ contentStyle: { backgroundColor: COLORS.dark } }} />
      <Stack.Screen name="manual" />
      <Stack.Screen name="paste" />
    </Stack>
  );
}
